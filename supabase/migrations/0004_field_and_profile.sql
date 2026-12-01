-- Worker correction requests (profile page) and DEM-02: worksites, field records captured offline,
-- idempotent synchronisation, conflict review and versioned capture rules.

-- Correction requests ------------------------------------------------------------------
create table public.correction_requests (
  id bigint generated always as identity primary key,
  person_id uuid not null references public.persons (id),
  field text not null check (field in ('name_en', 'name_te', 'dob', 'mobile', 'address', 'occupation')),
  new_value text not null check (length(new_value) between 2 and 300),
  reason text not null check (length(reason) between 5 and 300),
  status text not null default 'open' check (status in ('open', 'approved', 'rejected')),
  decision_reason text, decided_by_name text, decided_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index one_open_correction on public.correction_requests (person_id, field) where status = 'open';

create function public.request_correction(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_field text := p ->> 'field'; v_value text := btrim(coalesce(p ->> 'new_value', ''));
begin
  perform public.require_role('worker');
  select id into v_id from public.persons where user_id = auth.uid();
  if v_id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if length(btrim(coalesce(p ->> 'reason', ''))) < 5 then raise exception 'reason_required'; end if;
  if v_field = 'dob' and (v_value !~ '^\d{4}-\d{2}-\d{2}$' or v_value::date > current_date) then raise exception 'invalid_value'; end if;
  if v_field = 'mobile' and v_value !~ '^[6-9][0-9]{9}$' then raise exception 'invalid_value'; end if;
  insert into public.correction_requests (person_id, field, new_value, reason) values (v_id, v_field, v_value, btrim(p ->> 'reason'));
  perform public.note('correction.requested', v_id, jsonb_build_object('field', v_field));
  return '{}';
end $$;

create function public.decide_correction(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.correction_requests; r public.persons; choice text := p ->> 'decision'; v_reason text := btrim(coalesce(p ->> 'reason', '')); v_name text;
begin
  perform public.require_role('supervisor');
  if choice is null or choice not in ('approved', 'rejected') then raise exception 'invalid_value'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  select * into c from public.correction_requests where id = (p ->> 'correction_id')::bigint for update;
  if c.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  r := public.editable_person(c.person_id);
  if c.status <> 'open' then raise exception 'already_decided'; end if;
  if choice = 'approved' then
    -- The column constraints on persons still apply to the new value.
    update public.persons set
      name_en = case when c.field = 'name_en' then c.new_value else name_en end,
      name_te = case when c.field = 'name_te' then c.new_value else name_te end,
      dob = case when c.field = 'dob' then c.new_value::date else dob end,
      mobile = case when c.field = 'mobile' then c.new_value else mobile end,
      address = case when c.field = 'address' then c.new_value else address end,
      occupation = case when c.field = 'occupation' then c.new_value else occupation end
    where id = r.id;
  end if;
  select name_en into v_name from public.profiles where id = auth.uid();
  update public.correction_requests set status = choice, decision_reason = v_reason, decided_by_name = v_name, decided_at = now() where id = c.id;
  perform public.note('correction.' || choice, r.id, jsonb_build_object('field', c.field, 'reason', v_reason,
    'previous', to_jsonb(r) ->> c.field, 'new', c.new_value));
  return '{}';
end $$;

create function public.list_corrections(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(c) || jsonb_build_object('name_en', x.name_en, 'name_te', x.name_te, 'ref', x.ref, 'current', to_jsonb(x) ->> c.field) order by c.id), '[]')
  from public.correction_requests c join public.persons x on x.id = c.person_id where c.status = 'open' $$;

create or replace function public.get_person(p jsonb) returns jsonb
  language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'person', to_jsonb(x) - 'request_id' - 'user_id' - 'created_by',
    'centre', (select jsonb_build_object('name_en', c.name_en, 'name_te', c.name_te) from public.centres c where c.code = x.centre_code),
    'members', (select coalesce(jsonb_agg(to_jsonb(m) order by m.ref), '[]') from public.household_members m where m.person_id = x.id),
    'documents', (select coalesce(jsonb_agg(to_jsonb(d) order by d.kind), '[]') from public.documents d where d.person_id = x.id),
    'consents', (select coalesce(jsonb_agg(to_jsonb(c) order by c.purpose), '[]') from (
        select distinct on (purpose) purpose, given, at from public.consents where person_id = x.id order by purpose, id desc) c),
    'plan', (select coalesce(jsonb_agg(to_jsonb(i) order by i.follow_up), '[]') from public.plan_items i where i.person_id = x.id),
    'corrections', (select coalesce(jsonb_agg(to_jsonb(q) order by q.id desc), '[]') from public.correction_requests q where q.person_id = x.id),
    'history', (select coalesce(jsonb_agg(jsonb_build_object('at', a.at, 'action', a.action, 'by', a.detail ->> 'by', 'role', a.detail ->> 'role', 'reason', a.detail ->> 'reason') order by a.id desc), '[]')
        from public.audit_log a where a.detail ->> 'person_id' = x.id::text),
    'open_cases', (select count(*) from public.duplicate_cases d where d.person_id = x.id and d.status = 'open'))
  from public.persons x
  where x.id = (p ->> 'id')::uuid or (p ->> 'id' is null and x.user_id = auth.uid()) $$;

-- Worksites and field records ------------------------------------------------------------
create sequence public.worksite_ref;
create sequence public.field_ref;

create table public.worksites (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'SITE-' || lpad(nextval('public.worksite_ref')::text, 4, '0'),
  centre_code text not null references public.centres (code),
  name text not null check (length(name) between 3 and 150),
  employer text not null check (length(employer) between 2 and 150),
  address text not null check (length(address) between 3 and 300),
  created_at timestamptz not null default now(),
  unique (centre_code, name)
);

create table public.field_records (
  id uuid primary key, -- made on the device, so sending a record twice cannot store it twice
  ref text not null unique default 'FLD-' || lpad(nextval('public.field_ref')::text, 6, '0'),
  centre_code text not null references public.centres (code),
  worksite_id uuid not null references public.worksites (id),
  kind text not null check (kind in ('visit', 'attendance', 'service_request')),
  entry_mode text not null check (entry_mode in ('device', 'paper')),
  activity text check (length(activity) <= 200),
  worker_ref text,
  workers_present int check (workers_present between 0 and 5000),
  notes text check (length(notes) <= 500),
  captured_at timestamptz not null,
  received_at timestamptz not null default now(),
  captured_by uuid not null, captured_by_name text,
  config_version int not null,
  status text not null default 'recorded' check (status in ('recorded', 'conflict', 'discarded')),
  conflicts_with uuid references public.field_records (id),
  resolution_reason text, resolved_by_name text, resolved_at timestamptz
);
create index field_records_match on public.field_records (centre_code, worksite_id, kind, captured_at);

alter table public.correction_requests enable row level security;
alter table public.worksites enable row level security;
alter table public.field_records enable row level security;

create policy corrections_read on public.correction_requests for select to authenticated
  using (public.my_role() in ('worker', 'registration', 'supervisor') and exists (select 1 from public.persons p where p.id = person_id));
create policy worksites_read on public.worksites for select to authenticated
  using (public.my_role() in ('registration', 'supervisor', 'employment', 'training') and centre_code = public.my_centre());
create policy field_read on public.field_records for select to authenticated
  using (public.my_role() in ('registration', 'supervisor') and centre_code = public.my_centre());

revoke all on public.correction_requests, public.worksites, public.field_records from anon, authenticated;
grant select on public.correction_requests, public.worksites, public.field_records to authenticated;
grant select, insert on public.worksites to service_role;
grant usage on sequence public.worksite_ref to service_role;

create function public.add_worksite(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_role('registration', 'supervisor', 'employment');
  insert into public.worksites (centre_code, name, employer, address)
  values (public.my_centre(), btrim(p ->> 'name'), btrim(p ->> 'employer'), btrim(p ->> 'address'));
  perform public.note('worksite.added', null, jsonb_build_object('name', btrim(p ->> 'name')));
  return '{}';
end $$;

create function public.list_worksites(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(w) || jsonb_build_object('records', (select count(*) from public.field_records f where f.worksite_id = w.id)) order by w.ref), '[]')
  from public.worksites w
  where coalesce(btrim(p ->> 'q'), '') = '' or strpos(lower(w.name || ' ' || w.employer || ' ' || w.address || ' ' || w.ref), lower(btrim(p ->> 'q'))) > 0 $$;

create function public.submit_field_record(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare
  r public.field_records; old public.field_records; other uuid;
  cfg jsonb; ver int; field text; missing text[] := '{}';
  v_id uuid := (p ->> 'id')::uuid;
  v_site uuid := nullif(p ->> 'worksite_id', '')::uuid;
  v_kind text := p ->> 'kind';
  v_mode text := coalesce(nullif(p ->> 'entry_mode', ''), 'device');
  v_activity text := nullif(btrim(p ->> 'activity'), '');
  v_worker text := nullif(upper(btrim(p ->> 'worker_ref')), '');
  v_present int := nullif(p ->> 'workers_present', '')::int;
  v_notes text := nullif(btrim(p ->> 'notes'), '');
  v_at timestamptz := (p ->> 'captured_at')::timestamptz;
begin
  perform public.require_role('registration');
  if v_id is null or v_site is null or v_at is null or v_at > now() + interval '10 minutes' then raise exception 'invalid_value'; end if;
  if not exists (select 1 from public.worksites where id = v_site and centre_code = public.my_centre()) then
    raise exception using errcode = 'P0002', message = 'not_found';
  end if;
  perform pg_advisory_xact_lock(hashtext('field:' || v_site::text));

  select * into old from public.field_records where id = v_id;
  if old.id is not null then
    -- The same record sent again gets the stored answer; changed content under the same number is refused.
    if old.captured_by = auth.uid() and old.worksite_id = v_site and old.kind = v_kind and old.entry_mode = v_mode and old.captured_at = v_at
       and old.activity is not distinct from v_activity and old.worker_ref is not distinct from v_worker
       and old.workers_present is not distinct from v_present and old.notes is not distinct from v_notes then
      return jsonb_build_object('ref', old.ref, 'status', old.status, 'repeat', true);
    end if;
    raise exception 'changed_record';
  end if;

  select value, version into cfg, ver from public.config_versions where key = 'field' and status = 'active';
  for field in select jsonb_array_elements_text(cfg -> 'required') loop
    if coalesce(btrim(p ->> field), '') = '' then missing := missing || field; end if;
  end loop;
  if cardinality(missing) > 0 then raise exception 'missing_fields:%', array_to_string(missing, ','); end if;
  if v_worker is not null and not exists (select 1 from public.persons where ref = v_worker and centre_code = public.my_centre()) then
    raise exception 'unknown_worker';
  end if;

  -- Another entry for the same worksite, kind, day and worker (for example from paper) is held for review.
  select id into other from public.field_records
  where worksite_id = v_site and kind = v_kind and status <> 'discarded' and worker_ref is not distinct from v_worker
    and (captured_at at time zone 'Asia/Kolkata')::date = (v_at at time zone 'Asia/Kolkata')::date
  order by received_at limit 1;

  insert into public.field_records (id, centre_code, worksite_id, kind, entry_mode, activity, worker_ref, workers_present, notes,
    captured_at, captured_by, captured_by_name, config_version, status, conflicts_with)
  select v_id, public.my_centre(), v_site, v_kind, v_mode, v_activity, v_worker, v_present, v_notes, v_at, auth.uid(), pr.name_en, ver,
    case when other is null then 'recorded' else 'conflict' end, other
  from public.profiles pr where pr.id = auth.uid()
  returning * into r;
  perform public.note('field.received', null, jsonb_build_object('ref', r.ref, 'status', r.status, 'captured_at', r.captured_at));
  return jsonb_build_object('ref', r.ref, 'status', r.status, 'repeat', false);
end $$;

create function public.resolve_field_conflict(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.field_records; choice text := p ->> 'decision'; v_reason text := btrim(coalesce(p ->> 'reason', '')); v_name text;
begin
  perform public.require_role('supervisor');
  if choice is null or choice not in ('keep_both', 'discard', 'replace') then raise exception 'invalid_value'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  select * into r from public.field_records where id = (p ->> 'record_id')::uuid and centre_code = public.my_centre() for update;
  if r.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if r.status <> 'conflict' then raise exception 'already_decided'; end if;
  select name_en into v_name from public.profiles where id = auth.uid();
  if choice = 'replace' then
    update public.field_records set status = 'discarded', resolution_reason = v_reason, resolved_by_name = v_name, resolved_at = now()
    where id = r.conflicts_with;
  end if;
  update public.field_records set status = case when choice = 'discard' then 'discarded' else 'recorded' end,
    resolution_reason = v_reason, resolved_by_name = v_name, resolved_at = now() where id = r.id;
  perform public.note('field.' || choice, null, jsonb_build_object('ref', r.ref, 'reason', v_reason));
  return '{}';
end $$;

create function public.list_field_records(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.received_at desc), '[]') from (
    select f.id, f.ref, f.kind, f.entry_mode, f.activity, f.worker_ref, f.workers_present, f.notes, f.captured_at, f.received_at,
      f.captured_by_name, f.config_version, f.status, f.resolution_reason, f.resolved_by_name, w.name as worksite, f.worksite_id,
      (select to_jsonb(o) from (select o.ref, o.entry_mode, o.activity, o.worker_ref, o.workers_present, o.notes, o.captured_at, o.captured_by_name, o.status
         from public.field_records o where o.id = f.conflicts_with) o) as other
    from public.field_records f join public.worksites w on w.id = f.worksite_id
    order by f.received_at desc limit 100) x $$;

-- Capture rules join the intake rules under the same maker-checker procedure ---------------
alter table public.config_versions drop constraint config_versions_key_check;
alter table public.config_versions add constraint config_versions_key_check check (key in ('intake', 'field'));
insert into public.config_versions (key, version, value, status, created_by_name)
  values ('field', 1, '{"required": ["activity"]}', 'active', 'Initial setting');

create function public.propose_field_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_required jsonb := coalesce(p -> 'required', '[]'); v_name text; v_version int;
begin
  perform public.require_role('admin');
  if jsonb_typeof(v_required) <> 'array'
     or exists (select 1 from jsonb_array_elements_text(v_required) f where f not in ('activity', 'worker_ref', 'workers_present', 'notes')) then
    raise exception 'invalid_value';
  end if;
  perform pg_advisory_xact_lock(hashtext('config:field'));
  if exists (select 1 from public.config_versions where key = 'field' and status = 'draft') then raise exception 'draft_pending'; end if;
  select max(version) + 1 into v_version from public.config_versions where key = 'field';
  select name_en into v_name from public.profiles where id = auth.uid();
  insert into public.config_versions (key, version, value, created_by, created_by_name)
  values ('field', v_version, jsonb_build_object('required', v_required), auth.uid(), v_name);
  perform public.note('config.proposed', null, jsonb_build_object('key', 'field', 'version', v_version));
  return '{}';
end $$;

do $$
declare f text;
begin
  foreach f in array array['request_correction', 'decide_correction', 'list_corrections', 'get_person', 'add_worksite', 'list_worksites',
    'submit_field_record', 'resolve_field_conflict', 'list_field_records', 'propose_field_config'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
end $$;
