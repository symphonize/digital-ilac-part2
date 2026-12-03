-- Third review round: follow-ups completed by the responsible person, extra registration fields set by the
-- Administrator, search by occupation, field capture with a location image, trips with any worker as a
-- passenger and a return check, and the worksite readiness checklist (LA-06) that the Administrator can switch.

-- 1. The person named as responsible completes a follow-up ---------------------------------------
create or replace function public.complete_plan_item(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare i public.plan_items; v_name text;
begin
  perform public.require_role('registration', 'supervisor', 'counsellor', 'facilitation', 'training');
  select * into i from public.plan_items where id = (p ->> 'item_id')::uuid;
  if i.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  select name_en into v_name from public.profiles where id = auth.uid();
  -- Facilitation and training officers complete only follow-ups that name them.
  if public.my_role() in ('facilitation', 'training') and i.owner is distinct from v_name then raise exception using errcode = '42501', message = 'not_permitted'; end if;
  perform public.editable_person(i.person_id);
  update public.plan_items set status = 'done' where id = i.id;
  perform public.note('plan.item_done', i.person_id);
  return '{}';
end $$;

-- 2. Extra registration fields set by the Administrator ------------------------------------------
alter table public.persons add column extra jsonb not null default '{}';

create or replace function public.propose_intake_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_threshold int := (p ->> 'duplicate_threshold')::int; v_required jsonb := coalesce(p -> 'required', '[]'); v_name text; v_version int;
  v_extra jsonb := '[]'; v_line text; v_en text; v_te text; v_req boolean; v_key text;
begin
  perform public.require_role('admin');
  if v_threshold is null or v_threshold not between 30 and 100 or jsonb_typeof(v_required) <> 'array'
     or exists (select 1 from jsonb_array_elements_text(v_required) f where f not in ('mobile', 'dob', 'gender', 'address', 'occupation')) then
    raise exception 'invalid_value';
  end if;
  -- One extra field per line: "English label | Telugu label", with * at the end when it must be filled.
  foreach v_line in array regexp_split_to_array(coalesce(p ->> 'extra', ''), E'\r?\n') loop
    v_line := btrim(v_line);
    continue when v_line = '';
    v_req := right(v_line, 1) = '*';
    if v_req then v_line := btrim(left(v_line, -1)); end if;
    v_en := btrim(split_part(v_line, '|', 1));
    v_te := coalesce(nullif(btrim(split_part(v_line, '|', 2)), ''), v_en);
    v_key := 'x_' || btrim(regexp_replace(lower(v_en), '[^a-z0-9]+', '_', 'g'), '_');
    if length(v_en) not between 2 and 60 or length(v_te) > 80 or v_en ~ '[,:]' or v_te ~ '[,:]' or length(v_key) < 3
       or jsonb_array_length(v_extra) >= 10 or exists (select 1 from jsonb_array_elements(v_extra) e where e ->> 'key' = v_key) then
      raise exception 'invalid_value';
    end if;
    v_extra := v_extra || jsonb_build_object('key', v_key, 'label_en', v_en, 'label_te', v_te, 'required', v_req);
  end loop;
  perform pg_advisory_xact_lock(hashtext('config:intake'));
  if exists (select 1 from public.config_versions where key = 'intake' and status = 'draft') then raise exception 'draft_pending'; end if;
  select max(version) + 1 into v_version from public.config_versions where key = 'intake';
  select name_en into v_name from public.profiles where id = auth.uid();
  insert into public.config_versions (key, version, value, created_by, created_by_name)
  values ('intake', v_version, jsonb_build_object('duplicate_threshold', v_threshold, 'required', v_required, 'extra', v_extra), auth.uid(), v_name);
  perform public.note('config.proposed', null, jsonb_build_object('key', 'intake', 'version', v_version));
  return '{}';
end $$;

create or replace function public.register_person(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb; v_id uuid; k text; e jsonb; v_extra jsonb := '{}'; v_cfg jsonb; v_val text;
begin
  perform public.require_role('registration', 'supervisor');
  if p ->> 'bocw_status' = 'registered' and coalesce(p ->> 'file_bocw_card', '') = '' and p ->> 'doc_bocw_card' is distinct from 'true' then
    raise exception 'missing_fields:bocw_card';
  end if;
  if coalesce(p ->> 'fee_mode', '') <> '' and length(btrim(coalesce(p ->> 'fee_reference', ''))) < 3 then raise exception 'missing_fields:fee_reference'; end if;
  select value into v_cfg from public.config_versions where key = 'intake' and status = 'active';
  for e in select * from jsonb_array_elements(coalesce(v_cfg -> 'extra', '[]')) loop
    v_val := btrim(coalesce(p ->> ('extra_' || (e ->> 'key')), ''));
    if v_val = '' and (e ->> 'required')::boolean then raise exception 'missing_fields:%', e ->> 'label_en'; end if;
    if v_val <> '' then v_extra := v_extra || jsonb_build_object(e ->> 'key', left(v_val, 200)); end if;
  end loop;
  result := public.register_person_bocw(p);
  v_id := (result ->> 'id')::uuid;
  if v_extra <> '{}' then update public.persons set extra = v_extra where id = v_id; end if;
  foreach k in array array['photo', 'identity', 'address', 'bocw_card'] loop
    if coalesce(p ->> ('file_' || k), '') <> '' then perform public.store_document_file(v_id, k, p ->> ('file_' || k), p ->> ('name_' || k), coalesce(nullif(p ->> ('source_' || k), ''), 'upload')); end if;
  end loop;
  if coalesce(p ->> 'fee_mode', '') <> '' and not exists (select 1 from public.payments where person_id = v_id and purpose = 'registration') then
    perform public.add_payment(v_id, p);
  end if;
  return result;
end $$;

-- 3. Search finds a worker by occupation too -----------------------------------------------------
create or replace function public.list_persons(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) - 'ord' order by x.ord), '[]') from (
    select id, ref, name_en, name_te, mobile, occupation, status, created_at, bocw_number, bocw_status, bocw_valid_until,
      row_number() over (order by case when p ->> 'sort' = 'name' then lower(name_en) end, created_at desc) as ord
    from public.persons
    where status <> 'linked' and (coalesce(btrim(p ->> 'q'), '') = ''
       or strpos(lower(name_en || ' ' || ref || ' ' || coalesce(mobile, '') || ' ' || coalesce(bocw_number, '') || ' ' || coalesce(occupation, '')), lower(btrim(p ->> 'q'))) > 0)
    order by ord limit 100) x $$;

-- 4. Field capture: a location image, no worker, a conflict means the same day and activity -------
alter table public.field_records add column lat numeric(9, 6), add column lng numeric(9, 6), add column geo_image text check (length(geo_image) <= 400000);

create or replace function public.submit_field_record(p jsonb) returns jsonb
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
  v_lat numeric := nullif(p ->> 'lat', '')::numeric;
  v_lng numeric := nullif(p ->> 'lng', '')::numeric;
  v_image text := nullif(p ->> 'geo_image', '');
begin
  perform public.require_role('registration');
  if v_id is null or v_site is null or v_at is null or v_at > now() + interval '10 minutes' then raise exception 'invalid_value'; end if;
  if v_image is not null and (v_image !~ '^data:image/(jpeg|png|webp);base64,' or length(v_image) > 400000) then raise exception 'invalid_value'; end if;
  if v_lat is not null and (v_lat not between -90 and 90 or v_lng is null or v_lng not between -180 and 180) then raise exception 'invalid_value'; end if;
  if not exists (select 1 from public.worksites where id = v_site and centre_code = public.my_centre()) then
    raise exception using errcode = 'P0002', message = 'not_found';
  end if;
  perform pg_advisory_xact_lock(hashtext('field:' || v_site::text));

  select * into old from public.field_records where id = v_id;
  if old.id is not null then
    if old.captured_by = auth.uid() and old.worksite_id = v_site and old.kind = v_kind and old.entry_mode = v_mode and old.captured_at = v_at
       and old.activity is not distinct from v_activity and old.worker_ref is not distinct from v_worker
       and old.workers_present is not distinct from v_present and old.notes is not distinct from v_notes then
      return jsonb_build_object('ref', old.ref, 'status', old.status, 'repeat', true);
    end if;
    raise exception 'changed_record';
  end if;

  select value, version into cfg, ver from public.config_versions where key = 'field' and status = 'active';
  for field in select x from jsonb_array_elements_text(cfg -> 'required') x where x <> 'worker_ref' loop
    if coalesce(btrim(p ->> field), '') = '' then missing := missing || field; end if;
  end loop;
  if cardinality(missing) > 0 then raise exception 'missing_fields:%', array_to_string(missing, ','); end if;
  if v_worker is not null and not exists (select 1 from public.persons where ref = v_worker and centre_code = public.my_centre()) then
    raise exception 'unknown_worker';
  end if;

  -- Another entry for the same worksite, kind and day that repeats the activity or comes from the other
  -- source (paper against device) is held for review.
  select id into other from public.field_records
  where worksite_id = v_site and kind = v_kind and status <> 'discarded' and worker_ref is not distinct from v_worker
    and (captured_at at time zone 'Asia/Kolkata')::date = (v_at at time zone 'Asia/Kolkata')::date
    and (entry_mode <> v_mode or lower(coalesce(activity, '')) = lower(coalesce(v_activity, '')))
  order by received_at limit 1;

  insert into public.field_records (id, centre_code, worksite_id, kind, entry_mode, activity, worker_ref, workers_present, notes,
    captured_at, captured_by, captured_by_name, config_version, status, conflicts_with, lat, lng, geo_image)
  select v_id, public.my_centre(), v_site, v_kind, v_mode, v_activity, v_worker, v_present, v_notes, v_at, auth.uid(), pr.name_en, ver,
    case when other is null then 'recorded' else 'conflict' end, other, v_lat, v_lng, v_image
  from public.profiles pr where pr.id = auth.uid()
  returning * into r;
  perform public.note('field.received', null, jsonb_build_object('ref', r.ref, 'status', r.status, 'captured_at', r.captured_at));
  return jsonb_build_object('ref', r.ref, 'status', r.status, 'repeat', false);
end $$;

create or replace function public.list_field_records(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.received_at desc), '[]') from (
    select f.id, f.ref, f.kind, f.entry_mode, f.activity, f.worker_ref, f.workers_present, f.notes, f.captured_at, f.received_at,
      f.captured_by_name, f.config_version, f.status, f.resolution_reason, f.resolved_by_name, w.name as worksite, w.employer, f.worksite_id,
      f.lat, f.lng, (f.geo_image is not null) as has_image,
      (select to_jsonb(o) from (select o.ref, o.entry_mode, o.activity, o.worker_ref, o.workers_present, o.notes, o.captured_at, o.captured_by_name, o.status
         from public.field_records o where o.id = f.conflicts_with) o) as other
    from public.field_records f join public.worksites w on w.id = f.worksite_id
    order by f.received_at desc limit 100) x $$;

-- One record in full, with its location image.
create or replace function public.get_field_record(p jsonb) returns jsonb
  language sql stable set search_path = '' as $$
  select to_jsonb(f) - 'captured_by' || jsonb_build_object('worksite', w.name, 'employer', w.employer, 'address', w.address)
  from public.field_records f join public.worksites w on w.id = f.worksite_id where f.id = (p ->> 'id')::uuid $$;

-- 5. A trip takes any worker of the centre; the return check can be one tap --------------------
alter table public.trip_passengers drop constraint if exists trip_passengers_back_check;
alter table public.trip_passengers add constraint trip_passengers_back_check check (back in ('pending', 'returned', 'other_arrangement', 'not_applicable', 'not_returned'));

create or replace function public.create_trip(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare b public.training_batches; cfg jsonb; ver int; t public.trips; ids uuid[]; v_date date := nullif(p ->> 'trip_date', '')::date; v_seats int := (p ->> 'seats')::int;
begin
  perform public.require_role('training');
  select * into b from public.training_batches where id = nullif(p ->> 'batch_id', '')::uuid and centre_code = public.my_centre() for update;
  if b.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if v_date is null or v_date < current_date then raise exception 'date_past'; end if;
  select array_agg(distinct x::uuid) into ids from jsonb_array_elements_text(coalesce(p -> 'passengers', '[]')) x;
  if ids is null then raise exception 'no_passengers'; end if;
  if exists (select 1 from unnest(ids) i where not exists (select 1 from public.persons x where x.id = i and x.centre_code = b.centre_code and x.status <> 'linked')) then
    raise exception 'not_enrolled';
  end if;
  if cardinality(ids) > v_seats then raise exception 'over_capacity'; end if;
  if (p ->> 'licence_until')::date is null or (p ->> 'licence_until')::date < v_date then raise exception 'licence_expired'; end if;
  if (p ->> 'fitness_until')::date is null or (p ->> 'fitness_until')::date < v_date then raise exception 'fitness_expired'; end if;
  select value, version into cfg, ver from public.config_versions where key = 'trip' and status = 'active';
  if (cfg ->> 'escort_required')::boolean and coalesce(btrim(p ->> 'escort_name'), '') = '' then raise exception 'missing_fields:escort_name'; end if;
  insert into public.trips (centre_code, batch_id, purpose, trip_date, vehicle_number, seats, driver_name, licence_until, fitness_until, escort_name, status, config_version, created_by)
  values (b.centre_code, b.id, btrim(p ->> 'purpose'), v_date, upper(btrim(p ->> 'vehicle_number')), v_seats, btrim(p ->> 'driver_name'),
    (p ->> 'licence_until')::date, (p ->> 'fitness_until')::date, nullif(btrim(p ->> 'escort_name'), ''),
    case when (cfg ->> 'approval_required')::boolean then 'awaiting_approval' else 'authorised' end, ver, auth.uid())
  returning * into t;
  insert into public.trip_passengers (trip_id, person_id, person_ref, person_name)
  select t.id, x.id, x.ref, x.name_en from public.persons x where x.id = any (ids);
  perform public.note('trip.created', null, jsonb_build_object('trip', t.ref, 'status', t.status));
  return '{}';
end $$;

-- At the end of a trip the officer says that everyone came back, or names who did not.
create or replace function public.complete_trip(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips; v_in int := nullif(btrim(p ->> 'odometer_in'), '')::int; v_all text := p ->> 'all_returned'; ids uuid[];
begin
  perform public.require_role('training');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status <> 'departed' then raise exception 'wrong_stage'; end if;
  if v_all = 'true' then
    update public.trip_passengers set back = 'returned' where trip_id = t.id and outward = 'boarded' and back = 'pending';
  elsif v_all = 'false' then
    select array_agg(distinct x::uuid) into ids from jsonb_array_elements_text(coalesce(p -> 'not_returned', '[]')) x;
    if ids is null then raise exception 'missing_fields:not_returned'; end if;
    if exists (select 1 from unnest(ids) i where not exists (select 1 from public.trip_passengers where trip_id = t.id and person_id = i and outward = 'boarded')) then raise exception 'not_enrolled'; end if;
    update public.trip_passengers set back = case when person_id = any (ids) then 'not_returned' else 'returned' end,
      back_note = case when person_id = any (ids) then 'Did not return' else back_note end
    where trip_id = t.id and outward = 'boarded' and back = 'pending';
  end if;
  if exists (select 1 from public.trip_passengers where trip_id = t.id and outward = 'boarded' and back = 'pending') then raise exception 'unaccounted'; end if;
  if v_in is null then raise exception 'missing_fields:odometer_in'; end if;
  if v_in < t.odometer_out then raise exception 'reading_lower'; end if;
  update public.trips set status = 'completed', completed_at = now(), odometer_in = v_in where id = t.id;
  perform public.note('trip.completed', null, jsonb_build_object('trip', t.ref, 'km', v_in - t.odometer_out));
  return '{}';
end $$;

-- 6. Worksite permission and readiness checklist (LA-06), switched on or off by the Administrator ----
alter table public.config_versions drop constraint config_versions_key_check;
alter table public.config_versions add constraint config_versions_key_check check (key in ('intake', 'field', 'referral', 'trip', 'milestone', 'report', 'readiness'));
insert into public.config_versions (key, version, value, status, created_by_name)
  values ('readiness', 1, '{"enabled": true, "required": []}', 'active', 'Initial setting');

create function public.propose_readiness_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_role('admin');
  perform public.propose_config('readiness', jsonb_build_object('enabled', coalesce(p ->> 'enabled', '') = 'true', 'required', '[]'::jsonb));
  return '{}';
end $$;

create sequence public.readiness_ref;
create table public.readiness_checks (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'RDY-' || lpad(nextval('public.readiness_ref')::text, 6, '0'),
  centre_code text not null references public.centres (code),
  worksite_id uuid not null references public.worksites (id),
  permission_ref text not null check (length(permission_ref) between 2 and 80),
  valid_until date,
  visit_date date not null,
  activity_category text check (length(activity_category) <= 120),
  site_host text not null check (length(site_host) between 2 and 120),
  trainer text not null check (length(trainer) between 2 and 120),
  officer text not null check (length(officer) between 2 and 120),
  permitted_activity text check (length(permitted_activity) <= 300),
  capacity int check (capacity between 0 and 5000),
  deficiencies text check (length(deficiencies) <= 500),
  decision text not null check (decision in ('ready', 'ready_with_restriction', 'not_ready')),
  restriction text check (length(restriction) <= 300),
  recheck_date date,
  items jsonb not null,
  by_name text, at timestamptz not null default now()
);
alter table public.readiness_checks enable row level security;
revoke all on public.readiness_checks from anon, authenticated;
grant select on public.readiness_checks to authenticated;
grant select, insert on public.readiness_checks to service_role;
grant usage on sequence public.readiness_ref to service_role;
create policy readiness_read on public.readiness_checks for select to authenticated
  using (public.my_role() in ('registration', 'supervisor', 'employment', 'training') and centre_code = public.my_centre());

create function public.add_readiness_check(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_site uuid := nullif(p ->> 'worksite_id', '')::uuid; v_items jsonb := p -> 'items'; i jsonb; v_decision text := p ->> 'decision';
begin
  perform public.require_role('registration', 'supervisor', 'employment', 'training');
  if not exists (select 1 from public.config_versions where key = 'readiness' and status = 'active' and (value ->> 'enabled')::boolean) then raise exception 'feature_off'; end if;
  if not exists (select 1 from public.worksites where id = v_site and centre_code = public.my_centre()) then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if v_items is null or jsonb_typeof(v_items) <> 'array' or jsonb_array_length(v_items) <> 6 then raise exception 'invalid_value'; end if;
  if v_decision is null or v_decision not in ('ready', 'ready_with_restriction', 'not_ready') then raise exception 'invalid_value'; end if;
  for i in select * from jsonb_array_elements(v_items) loop
    if i ->> 'status' is null or i ->> 'status' not in ('met', 'not_met', 'not_applicable') then raise exception 'missing_fields:status'; end if;
    -- Actual status and evidence are recorded; not applicable only with reasons.
    if i ->> 'status' = 'not_applicable' and length(btrim(coalesce(i ->> 'observation', ''))) < 5 then raise exception 'reason_required'; end if;
    if i ->> 'status' = 'not_met' and (length(btrim(coalesce(i ->> 'action', ''))) < 3 or length(btrim(coalesce(i ->> 'person', ''))) < 2) then raise exception 'missing_fields:action'; end if;
  end loop;
  if v_decision = 'ready_with_restriction' and length(btrim(coalesce(p ->> 'restriction', ''))) < 3 then raise exception 'missing_fields:restriction'; end if;
  if v_decision = 'ready' and exists (select 1 from jsonb_array_elements(v_items) x where x ->> 'status' = 'not_met') then raise exception 'wrong_stage'; end if;
  insert into public.readiness_checks (centre_code, worksite_id, permission_ref, valid_until, visit_date, activity_category, site_host, trainer, officer,
    permitted_activity, capacity, deficiencies, decision, restriction, recheck_date, items, by_name)
  select public.my_centre(), v_site, btrim(p ->> 'permission_ref'), nullif(p ->> 'valid_until', '')::date, (p ->> 'visit_date')::date, nullif(btrim(p ->> 'activity_category'), ''),
    btrim(p ->> 'site_host'), btrim(p ->> 'trainer'), btrim(p ->> 'officer'), nullif(btrim(p ->> 'permitted_activity'), ''), nullif(p ->> 'capacity', '')::int,
    nullif(btrim(p ->> 'deficiencies'), ''), v_decision, nullif(btrim(p ->> 'restriction'), ''), nullif(p ->> 'recheck_date', '')::date, v_items, pr.name_en
  from public.profiles pr where pr.id = auth.uid();
  perform public.note('readiness.recorded', null, jsonb_build_object('reason', v_decision));
  return '{}';
end $$;

create function public.list_readiness(p jsonb default '{}') returns jsonb
  language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'enabled', coalesce((select (c.value ->> 'enabled')::boolean from public.config_versions c where c.key = 'readiness' and c.status = 'active'), false),
    'rows', case when public.my_role() in ('registration', 'supervisor', 'employment', 'training') then coalesce((
      select jsonb_agg(to_jsonb(r) || jsonb_build_object('worksite', w.name, 'employer', w.employer) order by r.at desc)
      from public.readiness_checks r join public.worksites w on w.id = r.worksite_id
      where r.centre_code = public.my_centre() and (nullif(p ->> 'worksite_id', '') is null or r.worksite_id = (p ->> 'worksite_id')::uuid)), '[]') else '[]'::jsonb end) $$;

-- The same grants as the functions they replace, and for the new ones.
do $$
declare f text;
begin
  foreach f in array array['complete_plan_item', 'propose_intake_config', 'register_person', 'list_persons', 'submit_field_record', 'list_field_records', 'get_field_record',
    'create_trip', 'complete_trip', 'propose_readiness_config', 'add_readiness_check', 'list_readiness'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
end $$;
