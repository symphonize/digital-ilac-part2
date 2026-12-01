-- DEM-04: employers and demand, job melas, offers and joining, voluntary training,
-- authorised trips with outward and return reconciliation, and the trip rule.

create sequence public.employer_ref;
create sequence public.vacancy_ref;
create sequence public.event_ref;
create sequence public.offer_ref;
create sequence public.batch_ref;
create sequence public.trip_ref;

create table public.employers (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'EMP-' || lpad(nextval('public.employer_ref')::text, 4, '0'),
  centre_code text not null references public.centres (code),
  user_id uuid unique references auth.users (id),
  name text not null check (length(name) between 3 and 150),
  contact text not null check (length(contact) between 2 and 120),
  mobile text check (mobile ~ '^[6-9][0-9]{9}$'),
  industry text not null check (length(industry) between 2 and 80),
  verified boolean not null default false,
  unique (centre_code, name)
);

create table public.vacancies (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'VAC-' || lpad(nextval('public.vacancy_ref')::text, 4, '0'),
  centre_code text not null references public.centres (code),
  employer_id uuid not null references public.employers (id),
  worksite_id uuid references public.worksites (id),
  job_role text not null check (length(job_role) between 2 and 120),
  skills text check (length(skills) <= 200),
  wage text not null check (length(wage) between 2 and 80),
  location text not null check (length(location) between 3 and 200),
  positions int not null check (positions between 1 and 5000),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);

create table public.job_events (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'MELA-' || lpad(nextval('public.event_ref')::text, 4, '0'),
  centre_code text not null references public.centres (code),
  name text not null check (length(name) between 3 and 150),
  held_on date not null,
  venue text not null check (length(venue) between 3 and 200),
  capacity int not null check (capacity between 1 and 5000),
  unique (centre_code, name, held_on)
);

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.job_events (id),
  centre_code text not null,
  person_id uuid not null references public.persons (id),
  person_ref text not null, person_name text not null,
  token int not null,
  registered_at timestamptz not null default now(),
  unique (event_id, person_id), unique (event_id, token)
);

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'OFF-' || lpad(nextval('public.offer_ref')::text, 4, '0'),
  centre_code text not null,
  vacancy_id uuid not null references public.vacancies (id),
  event_id uuid references public.job_events (id),
  person_id uuid not null references public.persons (id),
  person_ref text not null, person_name text not null,
  status text not null check (status in ('referred', 'offered', 'accepted', 'declined', 'not_selected', 'joined', 'not_joined')),
  note text,
  joined_on date, joining_evidence text,
  updated_at timestamptz not null default now(),
  unique (vacancy_id, person_id)
);

create table public.training_batches (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'TRN-' || lpad(nextval('public.batch_ref')::text, 4, '0'),
  centre_code text not null references public.centres (code),
  title text not null check (length(title) between 3 and 150),
  provider text not null check (length(provider) between 2 and 150),
  worksite_id uuid references public.worksites (id),
  vacancy_id uuid references public.vacancies (id),
  starts_on date not null,
  capacity int not null check (capacity between 1 and 1000),
  unique (centre_code, title, starts_on)
);

create table public.enrolments (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.training_batches (id),
  centre_code text not null,
  person_id uuid not null references public.persons (id),
  person_ref text not null, person_name text not null,
  consent_by text not null check (consent_by in ('worker', 'recorded_at_desk')),
  status text not null default 'enrolled' check (status in ('enrolled', 'attended', 'completed', 'absent', 'withdrawn')),
  updated_at timestamptz not null default now(),
  unique (batch_id, person_id)
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'TRIP-' || lpad(nextval('public.trip_ref')::text, 4, '0'),
  centre_code text not null references public.centres (code),
  batch_id uuid not null references public.training_batches (id),
  purpose text not null check (length(purpose) between 5 and 200),
  trip_date date not null,
  vehicle_number text not null check (length(vehicle_number) between 4 and 20),
  seats int not null check (seats between 1 and 80),
  driver_name text not null check (length(driver_name) between 2 and 120),
  licence_until date not null,
  fitness_until date not null,
  escort_name text check (length(escort_name) <= 120),
  status text not null check (status in ('awaiting_approval', 'authorised', 'sent_back', 'departed', 'completed', 'cancelled')),
  config_version int not null,
  created_by uuid not null, decided_by_name text, decision_reason text,
  departed_at timestamptz, completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.trip_passengers (
  trip_id uuid not null references public.trips (id),
  person_id uuid not null references public.persons (id),
  person_ref text not null, person_name text not null,
  outward text not null default 'listed' check (outward in ('listed', 'boarded', 'did_not_travel')),
  back text not null default 'pending' check (back in ('pending', 'returned', 'other_arrangement', 'not_applicable')),
  back_note text,
  primary key (trip_id, person_id)
);

-- Row-level security -----------------------------------------------------------------------
create function public.staff_of(centre text, variadic roles public.app_role[]) returns boolean
  language sql stable security definer set search_path = ''
  as $$ select coalesce(public.my_role() = any (roles) and centre = public.my_centre(), false) $$;
create function public.my_employer() returns uuid
  language sql stable security definer set search_path = ''
  as $$ select id from public.employers where user_id = auth.uid() $$;
create function public.own_vacancy(v uuid) returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.vacancies x where x.id = v and x.employer_id = public.my_employer()) $$;
create function public.on_trip(t uuid) returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.trip_passengers x where x.trip_id = t and x.person_id = public.my_person()) $$;

do $$
declare t text;
begin
  foreach t in array array['employers', 'vacancies', 'job_events', 'event_registrations', 'offers', 'training_batches', 'enrolments', 'trips', 'trip_passengers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;

create policy employers_read on public.employers for select to authenticated using (
  public.staff_of(centre_code, 'employment', 'supervisor', 'training') or user_id = auth.uid()
  or (public.my_role() = 'worker' and centre_code = public.my_centre()));
create policy vacancies_read on public.vacancies for select to authenticated using (
  public.staff_of(centre_code, 'employment', 'supervisor', 'training') or employer_id = public.my_employer()
  or (public.my_role() = 'worker' and centre_code = public.my_centre()));
create policy events_job_read on public.job_events for select to authenticated using (
  public.staff_of(centre_code, 'employment', 'supervisor', 'worker'));
create policy registrations_read on public.event_registrations for select to authenticated using (
  public.staff_of(centre_code, 'employment', 'supervisor') or person_id = public.my_person());
create policy offers_read on public.offers for select to authenticated using (
  public.staff_of(centre_code, 'employment', 'supervisor') or public.own_vacancy(vacancy_id) or person_id = public.my_person());
create policy batches_read on public.training_batches for select to authenticated using (
  public.staff_of(centre_code, 'training', 'supervisor', 'employment', 'worker'));
create policy enrolments_read on public.enrolments for select to authenticated using (
  public.staff_of(centre_code, 'training', 'supervisor', 'employment') or person_id = public.my_person());
create policy trips_read on public.trips for select to authenticated using (
  public.staff_of(centre_code, 'training', 'supervisor') or public.on_trip(id));
create policy passengers_read on public.trip_passengers for select to authenticated using (
  person_id = public.my_person() or exists (select 1 from public.trips x where x.id = trip_id and public.staff_of(x.centre_code, 'training', 'supervisor')));

-- The account setup script creates the starting employer, vacancy, job mela and batch.
grant select, insert, update on public.employers, public.vacancies, public.job_events, public.training_batches to service_role;
grant usage on sequence public.employer_ref, public.vacancy_ref, public.event_ref, public.batch_ref to service_role;

-- Employment -------------------------------------------------------------------------------
create function public.add_employer(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_role('employment');
  insert into public.employers (centre_code, name, contact, mobile, industry, verified)
  values (public.my_centre(), btrim(p ->> 'name'), btrim(p ->> 'contact'), nullif(btrim(p ->> 'mobile'), ''), btrim(p ->> 'industry'), coalesce(p ->> 'verified' = 'true', false));
  perform public.note('employer.added', null, jsonb_build_object('name', btrim(p ->> 'name')));
  return '{}';
end $$;

create function public.add_vacancy(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare e public.employers;
begin
  perform public.require_role('employment', 'employer');
  if public.my_role() = 'employer' then
    select * into e from public.employers where user_id = auth.uid();
  else
    select * into e from public.employers where id = nullif(p ->> 'employer_id', '')::uuid and centre_code = public.my_centre();
  end if;
  if e.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if nullif(p ->> 'worksite_id', '') is not null
     and not exists (select 1 from public.worksites where id = (p ->> 'worksite_id')::uuid and centre_code = e.centre_code) then
    raise exception using errcode = 'P0002', message = 'not_found';
  end if;
  insert into public.vacancies (centre_code, employer_id, worksite_id, job_role, skills, wage, location, positions)
  values (e.centre_code, e.id, nullif(p ->> 'worksite_id', '')::uuid, btrim(p ->> 'job_role'), nullif(btrim(p ->> 'skills'), ''),
    btrim(p ->> 'wage'), btrim(p ->> 'location'), (p ->> 'positions')::int);
  perform public.note('vacancy.added', null, jsonb_build_object('role', btrim(p ->> 'job_role')));
  return '{}';
end $$;

create function public.set_vacancy(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v public.vacancies;
begin
  perform public.require_role('employment', 'employer');
  select * into v from public.vacancies x where x.id = (p ->> 'vacancy_id')::uuid
    and ((public.my_role() = 'employment' and x.centre_code = public.my_centre()) or public.own_vacancy(x.id)) for update;
  if v.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if (p ->> 'status') is null or (p ->> 'status') not in ('open', 'closed') then raise exception 'invalid_value'; end if;
  update public.vacancies set status = p ->> 'status' where id = v.id;
  perform public.note('vacancy.' || (p ->> 'status'), null, jsonb_build_object('vacancy', v.ref));
  return '{}';
end $$;

create function public.add_event(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_role('employment');
  if nullif(p ->> 'held_on', '') is null or (p ->> 'held_on')::date < current_date then raise exception 'date_past'; end if;
  insert into public.job_events (centre_code, name, held_on, venue, capacity)
  values (public.my_centre(), btrim(p ->> 'name'), (p ->> 'held_on')::date, btrim(p ->> 'venue'), (p ->> 'capacity')::int);
  perform public.note('mela.added', null, jsonb_build_object('name', btrim(p ->> 'name')));
  return '{}';
end $$;

create function public.register_for_event(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare e public.job_events; r public.persons; n int;
begin
  perform public.require_role('employment');
  select * into e from public.job_events where id = (p ->> 'event_id')::uuid and centre_code = public.my_centre() for update;
  if e.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  r := public.editable_person((p ->> 'person_id')::uuid);
  if exists (select 1 from public.event_registrations where event_id = e.id and person_id = r.id) then raise exception 'already_registered'; end if;
  select count(*) into n from public.event_registrations where event_id = e.id;
  if n >= e.capacity then raise exception 'event_full'; end if;
  insert into public.event_registrations (event_id, centre_code, person_id, person_ref, person_name, token)
  values (e.id, e.centre_code, r.id, r.ref, r.name_en, n + 1);
  perform public.note('mela.registered', r.id, jsonb_build_object('event', e.ref));
  return '{}';
end $$;

-- A referral to an employer, or a spot offer made at a job mela.
create function public.record_offer(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v public.vacancies; r public.persons; v_status text := p ->> 'status'; v_event uuid := nullif(p ->> 'event_id', '')::uuid;
begin
  perform public.require_role('employment');
  if v_status is null or v_status not in ('referred', 'offered') then raise exception 'invalid_value'; end if;
  select * into v from public.vacancies where id = nullif(p ->> 'vacancy_id', '')::uuid and centre_code = public.my_centre() for update;
  if v.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if v.status <> 'open' then raise exception 'vacancy_closed'; end if;
  r := public.editable_person((p ->> 'person_id')::uuid);
  if v_event is not null and not exists (select 1 from public.event_registrations where event_id = v_event and person_id = r.id) then
    raise exception 'not_registered';
  end if;
  if p ->> 'consent' is distinct from 'true' then raise exception 'share_consent'; end if;
  if exists (select 1 from public.offers where vacancy_id = v.id and person_id = r.id) then raise exception 'already_offered'; end if;
  insert into public.offers (centre_code, vacancy_id, event_id, person_id, person_ref, person_name, status)
  values (v.centre_code, v.id, v_event, r.id, r.ref, r.name_en, v_status);
  perform public.note('offer.' || v_status, r.id, jsonb_build_object('vacancy', v.ref));
  return '{}';
end $$;

-- Officer or the vacancy's employer moves an offer forward. Joining needs a date and evidence.
create function public.offer_step(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare o public.offers; v_step text := p ->> 'step';
begin
  perform public.require_role('employment', 'employer');
  select * into o from public.offers x where x.id = (p ->> 'offer_id')::uuid
    and ((public.my_role() = 'employment' and x.centre_code = public.my_centre()) or public.own_vacancy(x.vacancy_id)) for update;
  if o.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if v_step in ('offered', 'not_selected') then
    if o.status <> 'referred' then raise exception 'wrong_stage'; end if;
  elsif v_step in ('joined', 'not_joined') then
    if o.status <> 'accepted' then raise exception 'wrong_stage'; end if;
    if v_step = 'joined' then
      if nullif(p ->> 'joined_on', '') is null or (p ->> 'joined_on')::date > current_date then raise exception 'invalid_value'; end if;
      if length(btrim(coalesce(p ->> 'evidence', ''))) < 3 then raise exception 'missing_fields:evidence'; end if;
    elsif length(btrim(coalesce(p ->> 'note', ''))) < 5 then raise exception 'reason_required';
    end if;
  else
    raise exception 'invalid_value';
  end if;
  update public.offers set status = v_step, note = coalesce(nullif(btrim(p ->> 'note'), ''), note),
    joined_on = case when v_step = 'joined' then (p ->> 'joined_on')::date end,
    joining_evidence = case when v_step = 'joined' then btrim(p ->> 'evidence') end, updated_at = now() where id = o.id;
  perform public.note('offer.' || v_step, o.person_id, jsonb_build_object('offer', o.ref));
  return '{}';
end $$;

create function public.respond_offer(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare o public.offers; v public.vacancies; v_answer text := p ->> 'answer';
begin
  perform public.require_role('worker');
  if v_answer is null or v_answer not in ('accepted', 'declined') then raise exception 'invalid_value'; end if;
  select * into o from public.offers where id = (p ->> 'offer_id')::uuid and person_id = public.my_person() for update;
  if o.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if o.status <> 'offered' then raise exception 'wrong_stage'; end if;
  select * into v from public.vacancies where id = o.vacancy_id for update;
  if v_answer = 'accepted' and (select count(*) from public.offers where vacancy_id = v.id and status in ('accepted', 'joined')) >= v.positions then
    raise exception 'vacancy_filled';
  end if;
  update public.offers set status = v_answer, updated_at = now() where id = o.id;
  perform public.note('offer.' || v_answer, o.person_id, jsonb_build_object('offer', o.ref));
  return '{}';
end $$;

-- Voluntary training -----------------------------------------------------------------------
create function public.add_batch(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_role('training');
  if nullif(p ->> 'starts_on', '') is null or (p ->> 'starts_on')::date < current_date then raise exception 'date_past'; end if;
  if nullif(p ->> 'worksite_id', '') is not null and not exists (select 1 from public.worksites where id = (p ->> 'worksite_id')::uuid and centre_code = public.my_centre()) then
    raise exception using errcode = 'P0002', message = 'not_found';
  end if;
  if nullif(p ->> 'vacancy_id', '') is not null and not exists (select 1 from public.vacancies where id = (p ->> 'vacancy_id')::uuid and centre_code = public.my_centre()) then
    raise exception using errcode = 'P0002', message = 'not_found';
  end if;
  insert into public.training_batches (centre_code, title, provider, worksite_id, vacancy_id, starts_on, capacity)
  values (public.my_centre(), btrim(p ->> 'title'), btrim(p ->> 'provider'), nullif(p ->> 'worksite_id', '')::uuid,
    nullif(p ->> 'vacancy_id', '')::uuid, (p ->> 'starts_on')::date, (p ->> 'capacity')::int);
  perform public.note('training.batch_added', null, jsonb_build_object('title', btrim(p ->> 'title')));
  return '{}';
end $$;

-- Joining is the worker's choice: made by the worker, or recorded at the desk with their agreement.
create function public.enrol(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare b public.training_batches; r public.persons; v_self boolean;
begin
  perform public.require_role('training', 'worker');
  v_self := public.my_role() = 'worker';
  select * into b from public.training_batches where id = (p ->> 'batch_id')::uuid and centre_code = public.my_centre() for update;
  if b.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if p ->> 'consent' is distinct from 'true' then raise exception 'training_consent'; end if;
  if v_self then
    select * into r from public.persons where user_id = auth.uid();
    if r.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  else
    r := public.editable_person((p ->> 'person_id')::uuid);
  end if;
  if exists (select 1 from public.enrolments where batch_id = b.id and person_id = r.id and status <> 'withdrawn') then raise exception 'already_registered'; end if;
  if (select count(*) from public.enrolments where batch_id = b.id and status <> 'withdrawn') >= b.capacity then raise exception 'event_full'; end if;
  insert into public.enrolments (batch_id, centre_code, person_id, person_ref, person_name, consent_by)
  values (b.id, b.centre_code, r.id, r.ref, r.name_en, case when v_self then 'worker' else 'recorded_at_desk' end)
  on conflict (batch_id, person_id) do update set status = 'enrolled', consent_by = excluded.consent_by, updated_at = now();
  perform public.note('training.enrolled', r.id, jsonb_build_object('batch', b.ref));
  return '{}';
end $$;

create function public.set_attendance(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare e public.enrolments; v_status text := p ->> 'status';
begin
  perform public.require_role('training', 'worker');
  if public.my_role() = 'worker' then
    select * into e from public.enrolments where id = (p ->> 'enrolment_id')::uuid and person_id = public.my_person() for update;
    if v_status is distinct from 'withdrawn' then raise exception using errcode = '42501', message = 'not_permitted'; end if;
  else
    select * into e from public.enrolments where id = (p ->> 'enrolment_id')::uuid and centre_code = public.my_centre() for update;
  end if;
  if e.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if v_status is null or v_status not in ('attended', 'completed', 'absent', 'withdrawn') then raise exception 'invalid_value'; end if;
  -- Completion follows recorded attendance.
  if v_status = 'completed' and e.status <> 'attended' then raise exception 'wrong_stage'; end if;
  update public.enrolments set status = v_status, updated_at = now() where id = e.id;
  perform public.note('training.' || v_status, e.person_id);
  return '{}';
end $$;

-- Trips ------------------------------------------------------------------------------------
create function public.create_trip(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare b public.training_batches; cfg jsonb; ver int; t public.trips; ids uuid[]; v_date date := nullif(p ->> 'trip_date', '')::date; v_seats int := (p ->> 'seats')::int;
begin
  perform public.require_role('training');
  select * into b from public.training_batches where id = nullif(p ->> 'batch_id', '')::uuid and centre_code = public.my_centre() for update;
  if b.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if v_date is null or v_date < current_date then raise exception 'date_past'; end if;
  select array_agg(distinct x::uuid) into ids from jsonb_array_elements_text(coalesce(p -> 'passengers', '[]')) x;
  if ids is null then raise exception 'no_passengers'; end if;
  if exists (select 1 from unnest(ids) i where not exists (select 1 from public.enrolments e where e.batch_id = b.id and e.person_id = i and e.status <> 'withdrawn')) then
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
  select t.id, e.person_id, e.person_ref, e.person_name from public.enrolments e where e.batch_id = b.id and e.person_id = any (ids);
  perform public.note('trip.created', null, jsonb_build_object('trip', t.ref, 'status', t.status));
  return '{}';
end $$;

create function public.own_centre_trip(p_id uuid) returns public.trips
  language plpgsql security definer set search_path = '' as $$
declare t public.trips;
begin
  select * into t from public.trips where id = p_id and centre_code = public.my_centre() for update;
  if t.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return t;
end $$;

create function public.decide_trip(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips; v_choice text := p ->> 'decision'; v_reason text := btrim(coalesce(p ->> 'reason', ''));
begin
  perform public.require_role('supervisor');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status <> 'awaiting_approval' then raise exception 'wrong_stage'; end if;
  if v_choice is null or v_choice not in ('authorised', 'sent_back') then raise exception 'invalid_value'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  if t.created_by = auth.uid() then raise exception 'own_record'; end if;
  update public.trips set status = v_choice, decision_reason = v_reason, decided_by_name = (select name_en from public.profiles where id = auth.uid()) where id = t.id;
  perform public.note('trip.' || v_choice, null, jsonb_build_object('trip', t.ref, 'reason', v_reason));
  return '{}';
end $$;

-- Outward: who actually boarded. Everyone else on the list did not travel.
create function public.record_departure(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips; ids uuid[];
begin
  perform public.require_role('training');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status <> 'authorised' then raise exception 'not_authorised'; end if;
  -- Documents are checked again on the day.
  if t.licence_until < current_date then raise exception 'licence_expired'; end if;
  if t.fitness_until < current_date then raise exception 'fitness_expired'; end if;
  select coalesce(array_agg(x::uuid), '{}') into ids from jsonb_array_elements_text(coalesce(p -> 'boarded', '[]')) x;
  if cardinality(ids) = 0 then raise exception 'no_passengers'; end if;
  if exists (select 1 from unnest(ids) i where not exists (select 1 from public.trip_passengers where trip_id = t.id and person_id = i)) then raise exception 'not_enrolled'; end if;
  update public.trip_passengers set outward = case when person_id = any (ids) then 'boarded' else 'did_not_travel' end,
    back = case when person_id = any (ids) then 'pending' else 'not_applicable' end where trip_id = t.id;
  update public.trips set status = 'departed', departed_at = now() where id = t.id;
  perform public.note('trip.departed', null, jsonb_build_object('trip', t.ref, 'boarded', cardinality(ids)));
  return '{}';
end $$;

-- Return: one passenger at a time. The trip completes only when nobody is unaccounted for.
create function public.record_return(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips; v_back text := p ->> 'back'; v_note text := nullif(btrim(p ->> 'note'), '');
begin
  perform public.require_role('training');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status <> 'departed' then raise exception 'wrong_stage'; end if;
  if v_back is null or v_back not in ('returned', 'other_arrangement') then raise exception 'invalid_value'; end if;
  if v_back = 'other_arrangement' and length(coalesce(v_note, '')) < 5 then raise exception 'reason_required'; end if;
  update public.trip_passengers set back = v_back, back_note = v_note where trip_id = t.id and person_id = (p ->> 'person_id')::uuid and outward = 'boarded';
  if not found then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  perform public.note('trip.return_recorded', (p ->> 'person_id')::uuid, jsonb_build_object('trip', t.ref, 'reason', v_note));
  return '{}';
end $$;

create function public.complete_trip(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips;
begin
  perform public.require_role('training');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status <> 'departed' then raise exception 'wrong_stage'; end if;
  if exists (select 1 from public.trip_passengers where trip_id = t.id and outward = 'boarded' and back = 'pending') then raise exception 'unaccounted'; end if;
  update public.trips set status = 'completed', completed_at = now() where id = t.id;
  perform public.note('trip.completed', null, jsonb_build_object('trip', t.ref));
  return '{}';
end $$;

create function public.cancel_trip(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips; v_reason text := btrim(coalesce(p ->> 'reason', ''));
begin
  perform public.require_role('training', 'supervisor');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status not in ('awaiting_approval', 'authorised', 'sent_back') then raise exception 'wrong_stage'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  update public.trips set status = 'cancelled', decision_reason = v_reason where id = t.id;
  perform public.note('trip.cancelled', null, jsonb_build_object('trip', t.ref, 'reason', v_reason));
  return '{}';
end $$;

-- Trip rule under maker-checker ------------------------------------------------------------
alter table public.config_versions drop constraint config_versions_key_check;
alter table public.config_versions add constraint config_versions_key_check check (key in ('intake', 'field', 'referral', 'trip'));
insert into public.config_versions (key, version, value, status, created_by_name)
  values ('trip', 1, '{"approval_required": true, "escort_required": false, "required": []}', 'active', 'Initial setting');
drop policy config_read on public.config_versions;
create policy config_read on public.config_versions for select to authenticated
  using (public.my_role() in ('admin', 'district', 'registration', 'supervisor', 'training'));

create function public.propose_trip_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_name text; v_version int; v_value jsonb;
begin
  perform public.require_role('admin');
  v_value := jsonb_build_object('approval_required', coalesce(p ->> 'approval_required' = 'true', false),
    'escort_required', coalesce(p ->> 'escort_required' = 'true', false), 'required', '[]'::jsonb);
  perform pg_advisory_xact_lock(hashtext('config:trip'));
  if exists (select 1 from public.config_versions where key = 'trip' and status = 'draft') then raise exception 'draft_pending'; end if;
  select max(version) + 1 into v_version from public.config_versions where key = 'trip';
  select name_en into v_name from public.profiles where id = auth.uid();
  insert into public.config_versions (key, version, value, created_by, created_by_name) values ('trip', v_version, v_value, auth.uid(), v_name);
  perform public.note('config.proposed', null, jsonb_build_object('key', 'trip', 'version', v_version));
  return '{}';
end $$;

-- Reads ------------------------------------------------------------------------------------
-- Only what is needed to choose a worker: no contact or identity details.
create function public.list_candidates(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('employment', 'training');
  return (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'ref', ref, 'name_en', name_en, 'name_te', name_te, 'occupation', occupation) order by name_en), '[]')
    from public.persons where centre_code = public.my_centre() and status <> 'linked');
end $$;

create function public.list_employers(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(e) - 'user_id' order by e.ref), '[]') from public.employers e $$;

create function public.list_vacancies(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(v) || jsonb_build_object('employer', e.name, 'worksite', w.name,
    'filled', (select count(*) from public.offers o where o.vacancy_id = v.id and o.status in ('accepted', 'joined'))) order by v.ref), '[]')
  from public.vacancies v
  left join public.employers e on e.id = v.employer_id
  left join public.worksites w on w.id = v.worksite_id $$;

create function public.list_events(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(e) || jsonb_build_object(
    'registrations', (select coalesce(jsonb_agg(to_jsonb(r) order by r.token), '[]') from public.event_registrations r where r.event_id = e.id),
    'offers', (select count(*) from public.offers o where o.event_id = e.id and o.status <> 'referred' and o.status <> 'not_selected'),
    'accepted', (select count(*) from public.offers o where o.event_id = e.id and o.status in ('accepted', 'joined', 'not_joined')),
    'joined', (select count(*) from public.offers o where o.event_id = e.id and o.status = 'joined')) order by e.held_on desc), '[]')
  from public.job_events e $$;

create function public.list_offers(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(o) || jsonb_build_object('job_role', v.job_role, 'wage', v.wage, 'location', v.location, 'vacancy', v.ref, 'employer', e.name) order by o.ref desc), '[]')
  from public.offers o
  left join public.vacancies v on v.id = o.vacancy_id
  left join public.employers e on e.id = v.employer_id $$;

create function public.list_batches(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(b) || jsonb_build_object('worksite', w.name,
    'enrolments', (select coalesce(jsonb_agg(to_jsonb(x) order by x.person_name), '[]') from public.enrolments x where x.batch_id = b.id)) order by b.starts_on, b.ref), '[]')
  from public.training_batches b left join public.worksites w on w.id = b.worksite_id $$;

create function public.list_trips(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(t) - 'created_by' || jsonb_build_object('batch', b.title,
    'passengers', (select coalesce(jsonb_agg(to_jsonb(x) order by x.person_name), '[]') from public.trip_passengers x where x.trip_id = t.id)) order by t.ref desc), '[]')
  from public.trips t left join public.training_batches b on b.id = t.batch_id $$;

do $$
declare f text;
begin
  foreach f in array array['add_employer', 'add_vacancy', 'set_vacancy', 'add_event', 'register_for_event', 'record_offer', 'offer_step', 'respond_offer',
    'add_batch', 'enrol', 'set_attendance', 'create_trip', 'decide_trip', 'record_departure', 'record_return', 'complete_trip', 'cancel_trip', 'propose_trip_config',
    'list_candidates', 'list_employers', 'list_vacancies', 'list_events', 'list_offers', 'list_batches', 'list_trips',
    'staff_of', 'my_employer', 'own_vacancy', 'on_trip'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
  execute 'revoke execute on function public.own_centre_trip(uuid) from public, anon, authenticated';
end $$;
