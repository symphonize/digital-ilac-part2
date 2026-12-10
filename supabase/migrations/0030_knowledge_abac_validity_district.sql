-- Enforce ABAC effective_date <= current_date, automatic expiry (valid_until),
-- and District-level scoping inside the Part 1 PDP knowledge functions.

alter table public.knowledge_documents
  add column if not exists district text;

alter table public.knowledge_versions
  add column if not exists valid_until date;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'knowledge_versions_valid_range'
      and conrelid = 'public.knowledge_versions'::regclass
  ) then
    alter table public.knowledge_versions
      add constraint knowledge_versions_valid_range
      check (valid_until is null or valid_until >= effective_date);
  end if;
end $$;

-- Effective district of the active signed-in caller (profile override, falling back to centre).
create or replace function public.my_district() returns text
  language sql stable security definer set search_path = '' as $$
  select coalesce(p.district, c.district)
  from public.profiles p
  left join public.centres c on c.code = p.centre_code
  where p.id = auth.uid() and p.active
$$;

-- Updated Part 1 ABAC gate: published status + role + centre + district + effective window + expiry.
create or replace function public.passage_visible(p_id uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.knowledge_passages s
    join public.knowledge_versions v on v.id = s.version_id
    join public.knowledge_documents d on d.id = v.document_id
    where s.id = p_id
      and v.status = 'published'
      and d.status = 'published'
      and public.my_role()::text = any (d.audience)
      and (d.centre_code is null or d.centre_code = public.my_centre())
      and (d.district is null or lower(d.district) = lower(coalesce(public.my_district(), '')))
      and v.effective_date <= current_date
      and (v.valid_until is null or v.valid_until >= current_date)
  )
$$;

create or replace function public.passage_json(p_id uuid) returns jsonb
  language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', s.id,
    'reference', d.reference,
    'title_en', d.title_en,
    'title_te', d.title_te,
    'route_en', d.route_en,
    'route_te', d.route_te,
    'district', d.district,
    'version', v.version,
    'effective_date', v.effective_date,
    'valid_until', v.valid_until,
    'section', s.section,
    'body_en', s.body_en,
    'body_te', s.body_te,
    'superseded', v.status = 'superseded',
    'current_version', (
      select max(version)
      from public.knowledge_versions c
      where c.document_id = d.id and c.status = 'published'
    )
  )
  from public.knowledge_passages s
  join public.knowledge_versions v on v.id = s.version_id
  join public.knowledge_documents d on d.id = v.document_id
  where s.id = p_id
$$;

create or replace function public.open_citation(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := (p ->> 'passage_id')::uuid;
  d public.knowledge_documents;
  v public.knowledge_versions;
begin
  if public.my_role() is null then
    raise exception using errcode = '42501', message = 'not_permitted';
  end if;

  select x.* into v
  from public.knowledge_versions x
  join public.knowledge_passages s on s.version_id = x.id
  where s.id = v_id;

  select * into d
  from public.knowledge_documents
  where id = v.document_id;

  if d.id is not null
     and public.assistant_granted()
     and public.my_role()::text = any (d.audience)
     and (d.centre_code is null or d.centre_code = public.my_centre())
     and (d.district is null or lower(d.district) = lower(coalesce(public.my_district(), ''))) then
    if d.status = 'withdrawn' then
      return jsonb_build_object('denied', 'source_withdrawn', 'reference', public.security_log('withdrawn_source', d.reference));
    end if;
    if v.effective_date > current_date then
      return jsonb_build_object('denied', 'source_not_effective', 'reference', public.security_log('not_yet_effective', d.reference));
    end if;
    if v.valid_until is not null and v.valid_until < current_date then
      return jsonb_build_object('denied', 'source_expired', 'reference', public.security_log('expired_source', d.reference));
    end if;
    if d.status = 'published' and v.status in ('published', 'superseded') then
      return public.passage_json(v_id);
    end if;
  end if;

  return jsonb_build_object('denied', 'not_permitted', 'reference', public.security_log('access_denied', 'Citation refused'));
end $$;

create or replace function public.save_source(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare
  d public.knowledge_documents;
  v_version uuid;
  v_audience text[];
  v_district text;
  v_effective date := (p ->> 'effective_date')::date;
  v_valid_until date := nullif(btrim(coalesce(p ->> 'valid_until', '')), '')::date;
  line text;
  parts text[];
  n int := 0;
  v_next int;
begin
  perform public.require_role('publisher');
  if v_valid_until is not null and v_valid_until < v_effective then
    raise exception 'invalid_validity_range';
  end if;

  if nullif(p ->> 'document_id', '') is not null then
    select * into d from public.knowledge_documents where id = (p ->> 'document_id')::uuid for update;
    if d.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
    if d.status = 'withdrawn' then raise exception 'source_withdrawn'; end if;
    if exists (select 1 from public.knowledge_versions where document_id = d.id and status = 'draft') then
      raise exception 'draft_pending';
    end if;
  else
    select array_agg(x) into v_audience
    from jsonb_array_elements_text(coalesce(p -> 'audience', '[]')) x
    where x in (select unnest(enum_range(null::public.app_role))::text);
    if v_audience is null then raise exception 'missing_fields:audience'; end if;
    v_district := nullif(btrim(coalesce(p ->> 'district', '')), '');

    insert into public.knowledge_documents (reference, title_en, title_te, route_en, route_te, audience, centre_code, district)
    values (
      upper(btrim(p ->> 'reference')),
      btrim(p ->> 'title_en'),
      nullif(btrim(p ->> 'title_te'), ''),
      btrim(p ->> 'route_en'),
      nullif(btrim(p ->> 'route_te'), ''),
      v_audience,
      case when p ->> 'centre_only' = 'true' then public.my_centre() end,
      v_district
    )
    returning * into d;
  end if;

  select coalesce(max(version), 0) + 1 into v_next
  from public.knowledge_versions
  where document_id = d.id;

  insert into public.knowledge_versions (document_id, version, effective_date, valid_until, change_note, by_name)
  select d.id, v_next, v_effective, v_valid_until, btrim(p ->> 'change_note'), name_en
  from public.profiles
  where id = auth.uid()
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

revoke execute on function public.my_district(), public.passage_visible(uuid), public.passage_json(uuid) from public, anon, authenticated;
revoke execute on function public.open_citation(jsonb), public.save_source(jsonb) from public, anon;
grant execute on function public.open_citation(jsonb), public.save_source(jsonb) to authenticated;

