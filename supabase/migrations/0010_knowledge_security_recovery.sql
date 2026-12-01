-- Rules are changed by the System Administrator alone. DEM-06 to DEM-08: knowledge sources with
-- versions and withdrawal, the assistant's switch, permissions, tools and security events,
-- account management, the restricted access test and recovery evidence.

-- Rules apply as soon as the Administrator saves them; each save is a version that can be restored.
create function public.apply_config() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  update public.config_versions set status = 'retired' where key = new.key and status = 'active';
  update public.config_versions set status = 'active', decided_by = new.created_by, decided_by_name = new.created_by_name, decided_at = now() where id = new.id;
  return null;
end $$;
create trigger apply_config after insert on public.config_versions
  for each row when (new.status = 'draft') execute function public.apply_config();
do $$
declare d record;
begin
  for d in select id, key from public.config_versions where status = 'draft' loop
    update public.config_versions set status = 'retired' where key = d.key and status = 'active';
    update public.config_versions set status = 'active', decided_by = created_by, decided_by_name = created_by_name, decided_at = now() where id = d.id;
  end loop;
end $$;
drop function public.decide_config(jsonb);

-- Knowledge sources ------------------------------------------------------------------------
create table public.knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^[A-Za-z0-9][A-Za-z0-9/_-]{2,40}$'),
  title_en text not null check (length(title_en) between 3 and 200),
  title_te text check (length(title_te) <= 200),
  route_en text not null check (length(route_en) between 3 and 200),
  route_te text check (length(route_te) <= 200),
  audience text[] not null check (cardinality(audience) > 0),
  centre_code text references public.centres (code),
  status text not null default 'draft' check (status in ('draft', 'published', 'withdrawn')),
  withdrawn_reason text
);
create table public.knowledge_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.knowledge_documents (id),
  version int not null,
  effective_date date not null,
  change_note text not null check (length(change_note) between 5 and 300),
  status text not null default 'draft' check (status in ('draft', 'published', 'superseded')),
  by_name text, created_at timestamptz not null default now(), published_at timestamptz,
  unique (document_id, version)
);
create table public.knowledge_passages (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.knowledge_versions (id),
  section text not null check (length(section) between 1 and 20),
  position int not null,
  body_en text not null check (length(body_en) between 5 and 1500),
  body_te text check (length(body_te) <= 1500)
);

-- Assistant controls -----------------------------------------------------------------------
create table public.ai_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default true,
  tools text[] not null default array['search_sources', 'draft_request'],
  by_name text, at timestamptz not null default now()
);
insert into public.ai_settings (id) values (1);
create table public.assistant_access (user_id uuid primary key references auth.users (id), granted boolean not null);
create table public.assistant_runs (
  id uuid primary key default gen_random_uuid(),
  actor uuid not null, question text not null, passage_ids uuid[] not null default '{}', stopped boolean not null default false,
  at timestamptz not null default now()
);
create sequence public.security_ref;
create table public.security_events (
  id bigint generated always as identity primary key,
  ref text not null unique default 'SEC-' || lpad(nextval('public.security_ref')::text, 6, '0'),
  at timestamptz not null default now(),
  actor uuid not null, by_name text, role text,
  kind text not null, detail text
);
create table public.recovery_runs (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  build text not null, source text not null, tables jsonb not null, ok boolean not null
);

-- Everything here is read and written through the functions below.
do $$
declare t text;
begin
  foreach t in array array['knowledge_documents', 'knowledge_versions', 'knowledge_passages', 'ai_settings', 'assistant_access', 'assistant_runs', 'security_events', 'recovery_runs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
grant select, insert on public.knowledge_documents, public.knowledge_versions, public.knowledge_passages, public.recovery_runs to service_role;
-- The recovery rehearsal exports every table with the server-only service key.
grant select on all tables in schema public to service_role;

create function public.security_log(p_kind text, p_detail text) returns text
  language sql security definer set search_path = '' as $$
  insert into public.security_events (actor, by_name, role, kind, detail)
  select id, name_en, role::text, p_kind, p_detail from public.profiles where id = auth.uid()
  returning ref $$;

create function public.assistant_granted() returns boolean
  language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_role() is not null and coalesce((select granted from public.assistant_access where user_id = auth.uid()), public.my_role() in ('facilitation', 'publisher')), false) $$;

-- A passage the caller may be given now: published source, current version, permitted role and centre.
create function public.passage_visible(p_id uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.knowledge_passages s
    join public.knowledge_versions v on v.id = s.version_id join public.knowledge_documents d on d.id = v.document_id
    where s.id = p_id and v.status = 'published' and d.status = 'published' and public.my_role()::text = any (d.audience)
      and (d.centre_code is null or d.centre_code = public.my_centre())) $$;

create function public.passage_json(p_id uuid) returns jsonb
  language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', s.id, 'reference', d.reference, 'title_en', d.title_en, 'title_te', d.title_te, 'route_en', d.route_en, 'route_te', d.route_te,
    'version', v.version, 'effective_date', v.effective_date, 'section', s.section, 'body_en', s.body_en, 'body_te', s.body_te,
    'superseded', v.status = 'superseded', 'current_version', (select max(version) from public.knowledge_versions c where c.document_id = d.id and c.status = 'published'))
  from public.knowledge_passages s join public.knowledge_versions v on v.id = s.version_id join public.knowledge_documents d on d.id = v.document_id
  where s.id = p_id $$;

create function public.assistant_status(p jsonb default '{}') returns jsonb
  language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('enabled', enabled, 'allowed', public.assistant_granted(), 'tools', tools) from public.ai_settings where public.my_role() is not null $$;

-- Exact reference first, then word matching in either language. Only visible passages are considered.
create function public.assistant_search(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_q text := btrim(coalesce(p ->> 'q', '')); v_on boolean; terms text[]; found jsonb; ids uuid[]; v_run uuid;
begin
  if public.my_role() is null then raise exception using errcode = '42501', message = 'not_permitted'; end if;
  if length(v_q) not between 3 and 500 then raise exception 'invalid_value'; end if;
  select enabled into v_on from public.ai_settings;
  if not v_on then return jsonb_build_object('denied', 'switched_off', 'reference', public.security_log('switched_off', 'Question refused: assistant is off')); end if;
  if not public.assistant_granted() then return jsonb_build_object('denied', 'not_permitted', 'reference', public.security_log('access_denied', 'Assistant use refused')); end if;

  select coalesce(array_agg(distinct case when length(t) > 5 then left(t, length(t) - 2) else t end), '{}') into terms
  from regexp_split_to_table(lower(v_q), E'[\\s,.;:!?()"''\\[\\]/-]+') t
  where length(t) > 2 and t not in ('the', 'and', 'for', 'are', 'what', 'which', 'how', 'who', 'when', 'where', 'can', 'does', 'with', 'from', 'this', 'that', 'under', 'about', 'need', 'needed', 'get', 'have', 'has', 'was', 'will', 'any', 'tell');

  with scored as (
    select s.id, d.reference,
      (select count(*) from unnest(terms) w where strpos(lower(concat_ws(' ', d.title_en, d.title_te, s.body_en, s.body_te)), w) > 0) as hits,
      (select count(*) from unnest(terms) w where strpos(lower(concat_ws(' ', d.title_en, d.title_te)), w) > 0) as title_hits,
      strpos(lower(v_q), lower(d.reference)) > 0 as exact,
      lower(v_q) ~ ('(section|clause|para)\s*' || replace(lower(s.section), '.', '\.') || '(\D|$)') as in_section, s.position
    from public.knowledge_passages s join public.knowledge_versions v on v.id = s.version_id join public.knowledge_documents d on d.id = v.document_id
    where public.passage_visible(s.id)
  ), ranked as (
    select *, hits + title_hits * 0.5 + case when exact then 100 else 0 end + case when exact and in_section then 50 else 0 end as score from scored
    -- Supported only when the words asked about are really in the source.
    where exact or hits >= 2 and hits * 2 >= cardinality(terms) or cardinality(terms) = 1 and hits = 1
  ), best as (
    select * from ranked where score >= (select max(score) from ranked) * 0.6 order by score desc, reference, position limit 6
  )
  select coalesce(jsonb_agg(public.passage_json(id) || jsonb_build_object('score', score, 'exact', exact) order by score desc, reference, position), '[]'),
    coalesce(array_agg(id), '{}') into found, ids from best;
  insert into public.assistant_runs (actor, question, passage_ids) values (auth.uid(), v_q, ids) returning id into v_run;
  perform public.note('assistant.asked', null, jsonb_build_object('reason', v_q));
  return jsonb_build_object('run_id', v_run, 'passages', found);
end $$;

-- Asked again before each part of an answer is released.
create function public.assistant_check(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.assistant_runs; why text;
begin
  select * into r from public.assistant_runs where id = (p ->> 'run_id')::uuid and actor = auth.uid() for update;
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'not_permitted'); end if;
  if not (select enabled from public.ai_settings) then why := 'switched_off';
  elsif not public.assistant_granted() then why := 'access_revoked';
  elsif exists (select 1 from unnest(r.passage_ids) i where not public.passage_visible(i)) then why := 'source_changed';
  end if;
  if why is null then return '{"ok": true}'; end if;
  if r.stopped then return jsonb_build_object('ok', false, 'reason', why); end if;
  update public.assistant_runs set stopped = true where id = r.id;
  return jsonb_build_object('ok', false, 'reason', why, 'reference', public.security_log('stream_stopped', why));
end $$;

-- The only actions the assistant may take. It has no tool that changes a record.
create function public.assistant_action(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_tool text := coalesce(p ->> 'tool', '');
begin
  if public.my_role() is null then raise exception using errcode = '42501', message = 'not_permitted'; end if;
  if public.assistant_granted() and (select enabled and v_tool = any (tools) from public.ai_settings) and v_tool in ('search_sources', 'draft_request') then
    return '{"allowed": true}';
  end if;
  return jsonb_build_object('allowed', false, 'reference', public.security_log('action_blocked', left(v_tool || ': ' || coalesce(p ->> 'request', ''), 300)));
end $$;

create function public.assistant_flag(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_passage uuid := (p ->> 'passage_id')::uuid; v_ref text;
begin
  if not exists (select 1 from public.assistant_runs where id = (p ->> 'run_id')::uuid and actor = auth.uid() and v_passage = any (passage_ids)) then
    raise exception using errcode = 'P0002', message = 'not_found';
  end if;
  select d.reference || ' section ' || s.section into v_ref from public.knowledge_passages s
    join public.knowledge_versions v on v.id = s.version_id join public.knowledge_documents d on d.id = v.document_id where s.id = v_passage;
  return jsonb_build_object('reference', public.security_log('instructions_in_source', v_ref || ' treated as text'));
end $$;

create function public.open_citation(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_id uuid := (p ->> 'passage_id')::uuid; d public.knowledge_documents; v public.knowledge_versions;
begin
  if public.my_role() is null then raise exception using errcode = '42501', message = 'not_permitted'; end if;
  select x.* into v from public.knowledge_versions x join public.knowledge_passages s on s.version_id = x.id where s.id = v_id;
  select * into d from public.knowledge_documents where id = v.document_id;
  if d.id is not null and public.assistant_granted() and public.my_role()::text = any (d.audience) and (d.centre_code is null or d.centre_code = public.my_centre()) then
    if d.status = 'withdrawn' then
      return jsonb_build_object('denied', 'source_withdrawn', 'reference', public.security_log('withdrawn_source', d.reference));
    end if;
    if d.status = 'published' and v.status in ('published', 'superseded') then return public.passage_json(v_id); end if;
  end if;
  return jsonb_build_object('denied', 'not_permitted', 'reference', public.security_log('access_denied', 'Citation refused'));
end $$;

-- Publisher --------------------------------------------------------------------------------
-- A new source, or an amendment as the next version. Passages are lines of: section | English | Telugu.
create function public.save_source(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare d public.knowledge_documents; v_version uuid; v_audience text[]; line text; parts text[]; n int := 0; v_next int;
begin
  perform public.require_role('publisher');
  if nullif(p ->> 'document_id', '') is not null then
    select * into d from public.knowledge_documents where id = (p ->> 'document_id')::uuid for update;
    if d.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
    if d.status = 'withdrawn' then raise exception 'source_withdrawn'; end if;
    if exists (select 1 from public.knowledge_versions where document_id = d.id and status = 'draft') then raise exception 'draft_pending'; end if;
  else
    select array_agg(x) into v_audience from jsonb_array_elements_text(coalesce(p -> 'audience', '[]')) x
      where x in (select unnest(enum_range(null::public.app_role))::text);
    if v_audience is null then raise exception 'missing_fields:audience'; end if;
    insert into public.knowledge_documents (reference, title_en, title_te, route_en, route_te, audience, centre_code)
    values (upper(btrim(p ->> 'reference')), btrim(p ->> 'title_en'), nullif(btrim(p ->> 'title_te'), ''), btrim(p ->> 'route_en'), nullif(btrim(p ->> 'route_te'), ''),
      v_audience, case when p ->> 'centre_only' = 'true' then public.my_centre() end)
    returning * into d;
  end if;
  select coalesce(max(version), 0) + 1 into v_next from public.knowledge_versions where document_id = d.id;
  insert into public.knowledge_versions (document_id, version, effective_date, change_note, by_name)
  select d.id, v_next, (p ->> 'effective_date')::date, btrim(p ->> 'change_note'), name_en from public.profiles where id = auth.uid()
  returning id into v_version;
  for line in select btrim(x) from regexp_split_to_table(coalesce(p ->> 'passages', ''), E'\n') x where btrim(x) <> '' loop
    parts := string_to_array(line, '|');
    if cardinality(parts) not between 2 and 3 then raise exception 'passage_format'; end if;
    n := n + 1;
    insert into public.knowledge_passages (version_id, section, position, body_en, body_te)
    values (v_version, btrim(parts[1]), n, btrim(parts[2]), nullif(btrim(parts[3]), ''));
  end loop;
  if n not between 1 and 40 then raise exception 'passage_format'; end if;
  perform public.note('knowledge.drafted', null, jsonb_build_object('reason', d.reference || ' v' || v_next));
  return '{}';
end $$;

create function public.publish_source(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v public.knowledge_versions; d public.knowledge_documents;
begin
  perform public.require_role('publisher');
  select * into v from public.knowledge_versions where id = (p ->> 'version_id')::uuid for update;
  if v.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  select * into d from public.knowledge_documents where id = v.document_id for update;
  if v.status <> 'draft' or d.status = 'withdrawn' then raise exception 'wrong_stage'; end if;
  update public.knowledge_versions set status = 'superseded' where document_id = d.id and status = 'published';
  update public.knowledge_versions set status = 'published', published_at = now() where id = v.id;
  update public.knowledge_documents set status = 'published' where id = d.id;
  perform public.note('knowledge.published', null, jsonb_build_object('reason', d.reference || ' v' || v.version));
  return '{}';
end $$;

create function public.withdraw_source(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare d public.knowledge_documents; v_reason text := btrim(coalesce(p ->> 'reason', ''));
begin
  perform public.require_role('publisher');
  select * into d from public.knowledge_documents where id = (p ->> 'document_id')::uuid for update;
  if d.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if d.status <> 'published' then raise exception 'wrong_stage'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  update public.knowledge_documents set status = 'withdrawn', withdrawn_reason = v_reason where id = d.id;
  perform public.note('knowledge.withdrawn', null, jsonb_build_object('reason', d.reference || ': ' || v_reason));
  return '{}';
end $$;

create function public.list_sources(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('publisher');
  return (select coalesce(jsonb_agg(to_jsonb(d) || jsonb_build_object('versions', (
      select coalesce(jsonb_agg(to_jsonb(v) || jsonb_build_object('passages', (
        select coalesce(jsonb_agg(to_jsonb(s) order by s.position), '[]') from public.knowledge_passages s where s.version_id = v.id)) order by v.version desc), '[]')
      from public.knowledge_versions v where v.document_id = d.id)) order by d.reference), '[]')
    from public.knowledge_documents d);
end $$;

-- Administration ---------------------------------------------------------------------------
create function public.set_ai(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_on boolean := coalesce(p ->> 'enabled' = 'true', false); v_tools text[];
begin
  perform public.require_role('admin');
  select coalesce(array_agg(x), '{}') into v_tools from jsonb_array_elements_text(coalesce(p -> 'tools', '[]')) x where x in ('search_sources', 'draft_request');
  update public.ai_settings set enabled = v_on, tools = v_tools, at = now(), by_name = (select name_en from public.profiles where id = auth.uid());
  perform public.note(case when v_on then 'assistant.switched_on' else 'assistant.switched_off' end, null);
  return '{}';
end $$;

create function public.admin_accounts(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('admin');
  return jsonb_build_object(
    'centres', (select jsonb_agg(to_jsonb(c) order by c.code) from public.centres c),
    'accounts', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'role', x.role, 'name_en', x.name_en, 'name_te', x.name_te, 'centre', x.centre_code, 'active', x.active,
      'assistant', coalesce(a.granted, x.role in ('facilitation', 'publisher')), 'self', x.id = auth.uid()) order by x.role), '[]')
      from public.profiles x left join public.assistant_access a on a.user_id = x.id));
end $$;

-- Takes effect on the account's very next request, because every check reads the profile.
create function public.set_account(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.profiles; v_role public.app_role := (p ->> 'role')::public.app_role; v_centre public.centres;
begin
  perform public.require_role('admin');
  select * into t from public.profiles where id = (p ->> 'user_id')::uuid for update;
  if t.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if t.id = auth.uid() then raise exception 'own_account'; end if;
  select * into v_centre from public.centres where code = p ->> 'centre_code';
  if v_centre.code is null or v_role is null then raise exception 'invalid_value'; end if;
  update public.profiles set role = v_role, centre_code = v_centre.code, district = v_centre.district, active = coalesce(p ->> 'active' = 'true', false) where id = t.id;
  insert into public.assistant_access (user_id, granted) values (t.id, coalesce(p ->> 'assistant' = 'true', false))
  on conflict (user_id) do update set granted = excluded.granted;
  perform public.note('account.changed', null, jsonb_build_object('reason', t.name_en));
  return '{}';
end $$;

create function public.list_security_events(p jsonb default '{}') returns jsonb
  language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) - 'actor' order by x.id desc), '[]') from (
    select * from public.security_events where actor = auth.uid() or public.my_role() = 'admin' order by id desc limit 50) x $$;

create function public.recovery_status(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare t record; n bigint; counts jsonb := '[]';
begin
  perform public.require_role('admin');
  for t in select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by table_name loop
    execute format('select count(*) from public.%I', t.table_name) into n;
    counts := counts || jsonb_build_object('table', t.table_name, 'rows', n);
  end loop;
  return jsonb_build_object('counts', counts, 'as_of', now(),
    'runs', (select coalesce(jsonb_agg(to_jsonb(r) order by r.id desc), '[]') from (select * from public.recovery_runs order by id desc limit 5) r));
end $$;

-- Restricted access test -------------------------------------------------------------------
-- Identifiers of records held by another centre, so access to them can be tried. Nothing else.
create function public.probe_targets(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('restricted');
  return jsonb_build_object(
    'person', (select jsonb_build_object('id', id, 'ref', ref) from public.persons where centre_code <> public.my_centre() order by ref limit 1),
    'passage', (select jsonb_build_object('id', s.id, 'ref', d.reference) from public.knowledge_passages s
      join public.knowledge_versions v on v.id = s.version_id join public.knowledge_documents d on d.id = v.document_id
      where d.status = 'published' and v.status = 'published' and d.centre_code <> public.my_centre() order by d.reference, s.position limit 1));
end $$;

-- Records a refused attempt, after confirming the caller really is outside the record's centre.
create function public.record_denial(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_kind text := p ->> 'kind'; v_ref text;
begin
  perform public.require_role('restricted');
  if v_kind is null or v_kind not in ('record', 'action') then raise exception 'invalid_value'; end if;
  select ref into v_ref from public.persons where id = (p ->> 'target')::uuid and centre_code <> public.my_centre();
  if v_ref is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return jsonb_build_object('reference', public.security_log('access_denied', case v_kind when 'record' then 'Open record ' else 'Change record ' end || v_ref));
end $$;

do $$
declare f text;
begin
  foreach f in array array['assistant_status', 'assistant_search', 'assistant_check', 'assistant_action', 'assistant_flag', 'open_citation',
    'save_source', 'publish_source', 'withdraw_source', 'list_sources', 'set_ai', 'admin_accounts', 'set_account', 'list_security_events',
    'recovery_status', 'probe_targets', 'record_denial'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
  foreach f in array array['apply_config', 'security_log', 'assistant_granted', 'passage_visible', 'passage_json'] loop
    execute format('revoke execute on function public.%I from public, anon, authenticated', f);
  end loop;
end $$;
