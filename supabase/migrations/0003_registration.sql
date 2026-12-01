-- Worker registration, household, documents, consent, duplicate review, development plan,
-- and versioned intake configuration with maker-checker approval.
-- Reads go through row-level security. Writes happen only in the functions below.

create schema if not exists extensions;
create extension if not exists pg_trgm with schema extensions;
grant usage on schema extensions to authenticated;

create sequence public.worker_ref;
create sequence public.dependent_ref;

create table public.config_versions (
  id bigint generated always as identity primary key,
  key text not null check (key = 'intake'),
  version int not null,
  value jsonb not null,
  status text not null default 'draft' check (status in ('draft', 'active', 'rejected', 'returned', 'retired')),
  created_by uuid, created_by_name text, created_at timestamptz not null default now(),
  decided_by uuid, decided_by_name text, decided_at timestamptz, reason text,
  unique (key, version)
);
create unique index one_active_config on public.config_versions (key) where status = 'active';
create unique index one_pending_config on public.config_versions (key) where status = 'draft';
insert into public.config_versions (key, version, value, status, created_by_name)
  values ('intake', 1, '{"duplicate_threshold": 60, "required": ["gender"]}', 'active', 'Initial setting');

create table public.persons (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'WRK-' || lpad(nextval('public.worker_ref')::text, 6, '0'),
  request_id uuid unique,
  centre_code text not null references public.centres (code),
  user_id uuid unique references auth.users (id),
  name_en text not null check (length(name_en) between 2 and 120),
  name_te text check (length(name_te) <= 120),
  gender text check (gender in ('female', 'male', 'other')),
  dob date check (dob > date '1900-01-01'),
  mobile text check (mobile ~ '^[6-9][0-9]{9}$'),
  address text check (length(address) <= 300),
  occupation text check (length(occupation) <= 80),
  experience_years int check (experience_years between 0 and 70),
  source text not null default 'walk_in' check (source in ('walk_in', 'outreach', 'labour_adda', 'worksite')),
  bocw_number text check (length(bocw_number) <= 40),
  status text not null default 'provisional' check (status in ('provisional', 'review', 'verified', 'linked')),
  linked_to uuid references public.persons (id),
  created_by uuid, created_at timestamptz not null default now()
);
create index persons_centre on public.persons (centre_code, created_at desc);

create table public.household_members (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.persons (id),
  ref text not null unique default 'DEP-' || lpad(nextval('public.dependent_ref')::text, 6, '0'),
  name text not null check (length(name) between 2 and 120),
  relation text not null check (relation in ('spouse', 'son', 'daughter', 'parent', 'sibling', 'other')),
  dob date check (dob > date '1900-01-01'),
  gender text check (gender in ('female', 'male', 'other')),
  education text check (length(education) <= 120),
  occupation text check (length(occupation) <= 80),
  needs text check (length(needs) <= 300)
);

create table public.documents (
  person_id uuid not null references public.persons (id),
  kind text not null check (kind in ('photo', 'identity', 'address', 'bocw_card')),
  status text not null default 'pending' check (status in ('pending', 'received', 'verified')),
  primary key (person_id, kind)
);

create table public.consents (
  id bigint generated always as identity primary key,
  person_id uuid not null references public.persons (id),
  purpose text not null check (purpose in ('registration', 'referral', 'notices')),
  given boolean not null,
  recorded_by uuid not null default auth.uid(),
  at timestamptz not null default now()
);

create table public.duplicate_cases (
  id bigint generated always as identity primary key,
  person_id uuid not null references public.persons (id),
  match_id uuid not null references public.persons (id),
  score int not null,
  reasons text[] not null,
  status text not null default 'open' check (status in ('open', 'linked', 'separate', 'superseded')),
  decision_reason text, decided_by_name text, decided_at timestamptz,
  superseded_by bigint references public.duplicate_cases (id),
  unique (person_id, match_id)
);

create table public.plan_items (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.persons (id),
  goal text not null check (length(goal) between 3 and 200),
  action text not null check (length(action) between 3 and 300),
  owner text not null check (length(owner) between 2 and 120),
  follow_up date not null,
  status text not null default 'open' check (status in ('open', 'done'))
);

create function public.my_centre() returns text
  language sql stable security definer set search_path = ''
  as $$ select centre_code from public.profiles where id = auth.uid() and active $$;

-- Row-level security ----------------------------------------------------------------
alter table public.config_versions enable row level security;
alter table public.persons enable row level security;
alter table public.household_members enable row level security;
alter table public.documents enable row level security;
alter table public.consents enable row level security;
alter table public.duplicate_cases enable row level security;
alter table public.plan_items enable row level security;

create policy config_read on public.config_versions for select to authenticated
  using (public.my_role() in ('admin', 'district', 'registration', 'supervisor'));

-- Centre staff see their own centre. A worker sees their own record.
create policy persons_read on public.persons for select to authenticated using (
  (public.my_role() in ('registration', 'supervisor', 'counsellor', 'restricted') and centre_code = public.my_centre())
  or (public.my_role() = 'worker' and user_id = auth.uid()));

-- A household link alone does not open another adult's details to a worker.
create policy members_read on public.household_members for select to authenticated using (
  exists (select 1 from public.persons p where p.id = person_id)
  and (public.my_role() <> 'worker' or dob > current_date - interval '18 years'));

create policy documents_read on public.documents for select to authenticated
  using (exists (select 1 from public.persons p where p.id = person_id));
create policy consents_read on public.consents for select to authenticated
  using (exists (select 1 from public.persons p where p.id = person_id));
create policy plans_read on public.plan_items for select to authenticated
  using (exists (select 1 from public.persons p where p.id = person_id));
create policy duplicates_read on public.duplicate_cases for select to authenticated using (
  public.my_role() in ('registration', 'supervisor') and exists (select 1 from public.persons p where p.id = person_id));
create policy audit_person_read on public.audit_log for select to authenticated using (
  detail ? 'person_id' and exists (select 1 from public.persons p where p.id::text = detail ->> 'person_id'));

revoke all on public.config_versions, public.persons, public.household_members, public.documents,
  public.consents, public.duplicate_cases, public.plan_items from anon, authenticated;
grant select on public.config_versions, public.persons, public.household_members, public.documents,
  public.consents, public.duplicate_cases, public.plan_items to authenticated;
-- The account setup script creates the record linked to the worker account.
grant select, insert, update on public.persons, public.household_members, public.documents to service_role;
grant usage on sequence public.worker_ref, public.dependent_ref to service_role;

-- Write functions --------------------------------------------------------------------
create function public.require_role(variadic allowed public.app_role[]) returns void
  language plpgsql stable security definer set search_path = '' as $$
begin
  if public.my_role() is null or not (public.my_role() = any (allowed)) then
    raise exception using errcode = '42501', message = 'not_permitted';
  end if;
end $$;

-- A record of the caller's centre that can still be changed, locked until the transaction ends.
create function public.editable_person(p_id uuid) returns public.persons
  language plpgsql security definer set search_path = '' as $$
declare r public.persons;
begin
  select * into r from public.persons where id = p_id and centre_code = public.my_centre() for update;
  if r.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if r.status = 'linked' then raise exception 'record_linked'; end if;
  return r;
end $$;

create function public.note(p_action text, p_person uuid, p_detail jsonb default '{}') returns void
  language sql security definer set search_path = '' as $$
  insert into public.audit_log (action, detail)
  select p_action, p_detail || jsonb_strip_nulls(jsonb_build_object('person_id', p_person, 'by', pr.name_en, 'role', pr.role))
  from public.profiles pr where pr.id = auth.uid() $$;

create function public.register_person(p jsonb) returns jsonb
  language plpgsql security definer set search_path = public, extensions as $$
declare
  cfg jsonb; ver int; field text; missing text[] := '{}';
  r public.persons; m record; found int := 0;
  v_request uuid := (p ->> 'request_id')::uuid;
begin
  perform require_role('registration', 'supervisor');
  if my_centre() is null then raise exception using errcode = '42501', message = 'not_permitted'; end if;
  -- One registration at a time per centre, so two desks cannot create the same person unnoticed.
  perform pg_advisory_xact_lock(hashtext('register:' || my_centre()));
  select * into r from persons where request_id = v_request and created_by = auth.uid();
  if r.id is not null then
    return jsonb_build_object('id', r.id, 'ref', r.ref, 'matches', (select count(*) from duplicate_cases where person_id = r.id));
  end if;

  select value, version into cfg, ver from config_versions where key = 'intake' and status = 'active';
  for field in select 'name_en' union select jsonb_array_elements_text(cfg -> 'required') loop
    if coalesce(btrim(p ->> field), '') = '' then missing := missing || field; end if;
  end loop;
  if cardinality(missing) > 0 then raise exception 'missing_fields:%', array_to_string(missing, ','); end if;
  if p ->> 'consent_registration' is distinct from 'true' then raise exception 'consent_required'; end if;
  if nullif(p ->> 'dob', '')::date > current_date then raise exception 'invalid_value'; end if;

  insert into persons (request_id, centre_code, name_en, name_te, gender, dob, mobile, address, occupation, experience_years, source, bocw_number, created_by)
  values (v_request, my_centre(), btrim(p ->> 'name_en'), nullif(btrim(p ->> 'name_te'), ''), nullif(p ->> 'gender', ''),
          nullif(p ->> 'dob', '')::date, nullif(btrim(p ->> 'mobile'), ''), nullif(btrim(p ->> 'address'), ''),
          nullif(btrim(p ->> 'occupation'), ''), nullif(p ->> 'experience_years', '')::int,
          coalesce(nullif(p ->> 'source', ''), 'walk_in'), nullif(btrim(p ->> 'bocw_number'), ''), auth.uid())
  returning * into r;

  insert into documents (person_id, kind, status)
  select r.id, k, case when p ->> ('doc_' || k) = 'true' then 'received' else 'pending' end
  from unnest(array['photo', 'identity', 'address', 'bocw_card']) k;
  insert into consents (person_id, purpose, given)
  values (r.id, 'registration', true), (r.id, 'notices', coalesce(p ->> 'consent_notices' = 'true', false));

  -- shortcut: duplicates are searched within the centre; widen to the State once cross-centre review has an owner.
  for m in
    select o.id,
      round(similarity(lower(o.name_en), lower(r.name_en)) * 40)::int
        + case when o.mobile = r.mobile then 35 else 0 end
        + case when o.dob = r.dob then 25 else 0 end as score,
      array_remove(array[
        case when similarity(lower(o.name_en), lower(r.name_en)) >= 0.4 then 'name' end,
        case when o.mobile = r.mobile then 'mobile' end,
        case when o.dob = r.dob then 'dob' end], null) as reasons
    from persons o
    where o.centre_code = r.centre_code and o.id <> r.id and o.status <> 'linked'
  loop
    if m.score >= (cfg ->> 'duplicate_threshold')::int then
      insert into duplicate_cases (person_id, match_id, score, reasons) values (r.id, m.id, m.score, m.reasons);
      found := found + 1;
    end if;
  end loop;
  if found > 0 then update persons set status = 'review' where id = r.id; end if;
  perform note('person.registered', r.id, jsonb_build_object('config_version', ver, 'matches', found));
  return jsonb_build_object('id', r.id, 'ref', r.ref, 'matches', found);
end $$;

create function public.add_member(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons;
begin
  perform public.require_role('registration', 'supervisor');
  r := public.editable_person((p ->> 'person_id')::uuid);
  if nullif(p ->> 'dob', '')::date > current_date then raise exception 'invalid_value'; end if;
  insert into public.household_members (person_id, name, relation, dob, gender, education, occupation, needs)
  values (r.id, btrim(p ->> 'name'), p ->> 'relation', nullif(p ->> 'dob', '')::date, nullif(p ->> 'gender', ''),
          nullif(btrim(p ->> 'education'), ''), nullif(btrim(p ->> 'occupation'), ''), nullif(btrim(p ->> 'needs'), ''));
  perform public.note('household.member_added', r.id);
  return '{}';
end $$;

-- A registration officer records receipt; only a supervisor marks a document verified or changes a verified one.
create function public.set_document(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons; old text; wanted text := p ->> 'status';
begin
  perform public.require_role('registration', 'supervisor');
  r := public.editable_person((p ->> 'person_id')::uuid);
  select status into old from public.documents where person_id = r.id and kind = p ->> 'kind';
  if (wanted = 'verified' or old = 'verified') and public.my_role() <> 'supervisor' then
    raise exception using errcode = '42501', message = 'not_permitted';
  end if;
  insert into public.documents (person_id, kind, status) values (r.id, p ->> 'kind', wanted)
  on conflict (person_id, kind) do update set status = excluded.status;
  perform public.note('document.' || wanted, r.id, jsonb_build_object('kind', p ->> 'kind', 'from', old));
  return '{}';
end $$;

create function public.verify_person(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons;
begin
  perform public.require_role('supervisor');
  r := public.editable_person((p ->> 'person_id')::uuid);
  if r.created_by = auth.uid() then raise exception 'own_record'; end if;
  if exists (select 1 from public.duplicate_cases where person_id = r.id and status = 'open') then raise exception 'duplicate_open'; end if;
  if not exists (select 1 from public.documents where person_id = r.id and kind = 'identity' and status = 'verified') then
    raise exception 'identity_not_verified';
  end if;
  update public.persons set status = 'verified' where id = r.id;
  perform public.note('person.verified', r.id);
  return '{}';
end $$;

create function public.decide_duplicate(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.duplicate_cases; r public.persons; other public.persons; v_reason text := btrim(coalesce(p ->> 'reason', ''));
  v_name text; choice text := p ->> 'decision';
begin
  perform public.require_role('supervisor');
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  if choice not in ('linked', 'separate') or choice is null then raise exception 'invalid_value'; end if;
  select * into c from public.duplicate_cases where id = (p ->> 'case_id')::bigint for update;
  if c.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  r := public.editable_person(c.person_id);
  if c.status <> 'open' then raise exception 'already_decided'; end if;
  if r.created_by = auth.uid() then raise exception 'own_record'; end if;
  select name_en into v_name from public.profiles where id = auth.uid();
  if choice = 'linked' then
    other := public.editable_person(c.match_id);
    -- A record that others are linked to cannot itself be linked away.
    if exists (select 1 from public.persons where linked_to = r.id) then raise exception 'record_linked'; end if;
    update public.persons set status = 'linked', linked_to = other.id where id = r.id;
    update public.duplicate_cases set status = 'superseded', superseded_by = c.id where person_id = r.id and status = 'open' and id <> c.id;
  end if;
  update public.duplicate_cases set status = choice, decision_reason = v_reason, decided_by_name = v_name, decided_at = now() where id = c.id;
  if choice = 'separate' and not exists (select 1 from public.duplicate_cases where person_id = r.id and status = 'open') then
    update public.persons set status = 'provisional' where id = r.id and status = 'review';
  end if;
  perform public.note('duplicate.' || choice, r.id, jsonb_build_object('match_id', c.match_id, 'reason', v_reason));
  return '{}';
end $$;

create function public.reverse_duplicate(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.duplicate_cases; v_reason text := btrim(coalesce(p ->> 'reason', ''));
begin
  perform public.require_role('supervisor');
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  select d.* into c from public.duplicate_cases d join public.persons x on x.id = d.person_id
    where d.id = (p ->> 'case_id')::bigint and x.centre_code = public.my_centre() for update;
  if c.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if c.status not in ('linked', 'separate') then raise exception 'not_decided'; end if;
  if c.status = 'separate' and exists (select 1 from public.persons where id = c.person_id and status = 'linked') then
    raise exception 'record_linked';
  end if;
  update public.persons set status = 'review', linked_to = null where id = c.person_id;
  update public.duplicate_cases set status = 'open', superseded_by = null, decision_reason = null, decided_by_name = null, decided_at = null
    where id = c.id or superseded_by = c.id;
  perform public.note('duplicate.reversed', c.person_id, jsonb_build_object('match_id', c.match_id, 'reason', v_reason, 'was', c.status));
  return '{}';
end $$;

create function public.add_plan_item(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons;
begin
  perform public.require_role('registration', 'supervisor', 'counsellor');
  r := public.editable_person((p ->> 'person_id')::uuid);
  if nullif(p ->> 'follow_up', '') is null or (p ->> 'follow_up')::date < current_date then raise exception 'follow_up_past'; end if;
  insert into public.plan_items (person_id, goal, action, owner, follow_up)
  values (r.id, btrim(p ->> 'goal'), btrim(p ->> 'action'), btrim(p ->> 'owner'), (p ->> 'follow_up')::date);
  perform public.note('plan.item_added', r.id);
  return '{}';
end $$;

create function public.complete_plan_item(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare i public.plan_items;
begin
  perform public.require_role('registration', 'supervisor', 'counsellor');
  select * into i from public.plan_items where id = (p ->> 'item_id')::uuid;
  if i.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  perform public.editable_person(i.person_id);
  update public.plan_items set status = 'done' where id = i.id;
  perform public.note('plan.item_done', i.person_id);
  return '{}';
end $$;

-- A worker records their own optional consents. Each choice is kept; the latest applies.
create function public.record_consent(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  perform public.require_role('worker');
  select id into v_id from public.persons where user_id = auth.uid();
  if v_id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if p ->> 'purpose' not in ('referral', 'notices') or p ->> 'given' not in ('true', 'false') then raise exception 'invalid_value'; end if;
  insert into public.consents (person_id, purpose, given) values (v_id, p ->> 'purpose', (p ->> 'given')::boolean);
  perform public.note('consent.recorded', v_id, jsonb_build_object('purpose', p ->> 'purpose', 'given', p ->> 'given'));
  return '{}';
end $$;

create function public.propose_intake_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_threshold int := (p ->> 'duplicate_threshold')::int; v_required jsonb := coalesce(p -> 'required', '[]'); v_name text; v_version int;
begin
  perform public.require_role('admin');
  if v_threshold is null or v_threshold not between 30 and 100 or jsonb_typeof(v_required) <> 'array'
     or exists (select 1 from jsonb_array_elements_text(v_required) f where f not in ('mobile', 'dob', 'gender', 'address', 'occupation')) then
    raise exception 'invalid_value';
  end if;
  perform pg_advisory_xact_lock(hashtext('config:intake'));
  if exists (select 1 from public.config_versions where key = 'intake' and status = 'draft') then raise exception 'draft_pending'; end if;
  select max(version) + 1 into v_version from public.config_versions where key = 'intake';
  select name_en into v_name from public.profiles where id = auth.uid();
  insert into public.config_versions (key, version, value, created_by, created_by_name)
  values ('intake', v_version, jsonb_build_object('duplicate_threshold', v_threshold, 'required', v_required), auth.uid(), v_name);
  perform public.note('config.proposed', null, jsonb_build_object('key', 'intake', 'version', v_version));
  return '{}';
end $$;

create function public.decide_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.config_versions; choice text := p ->> 'decision'; v_reason text := btrim(coalesce(p ->> 'reason', '')); v_name text;
begin
  perform public.require_role('district');
  if choice is null or choice not in ('active', 'rejected', 'returned') then raise exception 'invalid_value'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  select * into c from public.config_versions where id = (p ->> 'config_id')::bigint for update;
  if c.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if c.status <> 'draft' then raise exception 'already_decided'; end if;
  if c.created_by = auth.uid() then raise exception 'own_record'; end if;
  select name_en into v_name from public.profiles where id = auth.uid();
  if choice = 'active' then update public.config_versions set status = 'retired' where key = c.key and status = 'active'; end if;
  update public.config_versions set status = choice, decided_by = auth.uid(), decided_by_name = v_name, decided_at = now(), reason = v_reason where id = c.id;
  perform public.note('config.' || choice, null, jsonb_build_object('key', c.key, 'version', c.version, 'reason', v_reason));
  return '{}';
end $$;

-- Read functions (run as the caller, so row-level security decides what is returned) -----
create function public.list_persons(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc), '[]') from (
    select id, ref, name_en, name_te, mobile, occupation, status, created_at from public.persons
    where coalesce(btrim(p ->> 'q'), '') = ''
       or strpos(lower(name_en || ' ' || ref || ' ' || coalesce(mobile, '')), lower(btrim(p ->> 'q'))) > 0
    order by created_at desc limit 100) x $$;

create function public.get_person(p jsonb) returns jsonb
  language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'person', to_jsonb(x) - 'request_id' - 'user_id' - 'created_by',
    'members', (select coalesce(jsonb_agg(to_jsonb(m) order by m.ref), '[]') from public.household_members m where m.person_id = x.id),
    'documents', (select coalesce(jsonb_agg(to_jsonb(d) order by d.kind), '[]') from public.documents d where d.person_id = x.id),
    'consents', (select coalesce(jsonb_agg(to_jsonb(c) order by c.purpose), '[]') from (
        select distinct on (purpose) purpose, given, at from public.consents where person_id = x.id order by purpose, id desc) c),
    'plan', (select coalesce(jsonb_agg(to_jsonb(i) order by i.follow_up), '[]') from public.plan_items i where i.person_id = x.id),
    'history', (select coalesce(jsonb_agg(jsonb_build_object('at', a.at, 'action', a.action, 'by', a.detail ->> 'by', 'role', a.detail ->> 'role', 'reason', a.detail ->> 'reason') order by a.id desc), '[]')
        from public.audit_log a where a.detail ->> 'person_id' = x.id::text),
    'open_cases', (select count(*) from public.duplicate_cases d where d.person_id = x.id and d.status = 'open'))
  from public.persons x
  where x.id = (p ->> 'id')::uuid or (p ->> 'id' is null and x.user_id = auth.uid()) $$;

create function public.list_duplicates(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', d.id, 'score', d.score, 'reasons', d.reasons, 'status', d.status, 'decision_reason', d.decision_reason,
    'decided_by', d.decided_by_name, 'decided_at', d.decided_at,
    'new', to_jsonb(a) - 'request_id' - 'user_id' - 'created_by',
    'existing', to_jsonb(b) - 'request_id' - 'user_id' - 'created_by') order by (d.status = 'open') desc, d.id desc), '[]')
  from public.duplicate_cases d
  join public.persons a on a.id = d.person_id
  join public.persons b on b.id = d.match_id
  where d.status <> 'superseded' $$;

create function public.list_config(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(c) - 'created_by' - 'decided_by' order by c.version desc), '[]') from public.config_versions c $$;

-- Nothing is callable without signing in; the helpers are not callable at all.
do $$
declare f text;
begin
  foreach f in array array['register_person', 'add_member', 'set_document', 'verify_person', 'decide_duplicate', 'reverse_duplicate',
    'add_plan_item', 'complete_plan_item', 'record_consent', 'propose_intake_config', 'decide_config',
    'list_persons', 'get_person', 'list_duplicates', 'list_config', 'my_centre'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
  foreach f in array array['require_role', 'editable_person', 'note'] loop
    execute format('revoke execute on function public.%I from public, anon, authenticated', f);
  end loop;
end $$;
