-- DEM-05: dependent counselling (cases, plan, restricted notes, education and vocational referral,
-- milestones and outcome), appointments, the reconciled report and governed query, and their rules.

create sequence public.case_ref;

create table public.counselling_cases (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'CAS-' || lpad(nextval('public.case_ref')::text, 5, '0'),
  centre_code text not null references public.centres (code),
  member_id uuid not null references public.household_members (id),
  person_id uuid not null references public.persons (id),
  member_ref text not null, member_name text not null, worker_ref text not null,
  concern text not null check (length(concern) between 5 and 300),
  assessment text check (length(assessment) <= 1000),
  interests text check (length(interests) <= 300),
  education_goal text check (length(education_goal) <= 300),
  vocational_goal text check (length(vocational_goal) <= 300),
  career_plan text check (length(career_plan) <= 1000),
  planned_at timestamptz,
  template_version int not null,
  status text not null default 'open' check (status in ('open', 'closed')),
  outcome text check (outcome in ('goal_achieved', 'continuing_education', 'in_training', 'discontinued')),
  outcome_note text, closed_at timestamptz,
  counsellor_name text,
  opened_at timestamptz not null default now()
);
create unique index one_open_case on public.counselling_cases (member_id) where status = 'open';

create table public.counselling_notes (
  id bigint generated always as identity primary key,
  case_id uuid not null references public.counselling_cases (id),
  note text not null check (length(note) between 5 and 1000),
  by_name text, at timestamptz not null default now()
);

create table public.case_referrals (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.counselling_cases (id),
  kind text not null check (kind in ('education', 'vocational')),
  institution text not null check (length(institution) between 3 and 150),
  programme text not null check (length(programme) between 2 and 150),
  reason text not null check (length(reason) between 5 and 300),
  status text not null default 'proposed' check (status in ('proposed', 'applied', 'admitted', 'not_admitted', 'completed', 'withdrawn')),
  evidence text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.counselling_cases (id),
  position int not null,
  title text not null check (length(title) between 3 and 150),
  planned_on date not null,
  status text not null default 'planned' check (status in ('planned', 'achieved', 'missed')),
  achieved_on date, note text, follow_up date,
  unique (case_id, position)
);

create table public.case_events (
  id bigint generated always as identity primary key,
  case_id uuid not null references public.counselling_cases (id),
  at timestamptz not null default now(),
  action text not null, by_name text
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  centre_code text not null references public.centres (code),
  person_id uuid not null references public.persons (id),
  case_id uuid references public.counselling_cases (id),
  kind text not null check (kind in ('counselling', 'service')),
  starts_at timestamptz not null,
  venue text not null check (length(venue) between 3 and 200),
  status text not null default 'scheduled' check (status in ('scheduled', 'attended', 'missed', 'cancelled'))
);

-- Counselling records, including restricted notes, are open only to the counsellor of the centre.
do $$
declare t text;
begin
  foreach t in array array['counselling_cases', 'counselling_notes', 'case_referrals', 'milestones', 'case_events', 'appointments'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;
create policy cases_read on public.counselling_cases for select to authenticated
  using (public.my_role() = 'counsellor' and centre_code = public.my_centre());
create policy notes_read on public.counselling_notes for select to authenticated
  using (exists (select 1 from public.counselling_cases c where c.id = case_id));
create policy case_referrals_read on public.case_referrals for select to authenticated
  using (exists (select 1 from public.counselling_cases c where c.id = case_id));
create policy milestones_read on public.milestones for select to authenticated
  using (exists (select 1 from public.counselling_cases c where c.id = case_id));
create policy case_events_read on public.case_events for select to authenticated
  using (exists (select 1 from public.counselling_cases c where c.id = case_id));
create policy appointments_read on public.appointments for select to authenticated
  using (public.my_role() = 'counsellor' and centre_code = public.my_centre());
grant select, insert, update on public.counselling_cases, public.case_referrals, public.milestones, public.case_events, public.appointments to service_role;
grant usage on sequence public.case_ref to service_role;
grant select on public.config_versions, public.household_members to service_role;

-- Rules: milestone template, and which measures and filters reports allow -------------------
alter table public.config_versions drop constraint config_versions_key_check;
alter table public.config_versions add constraint config_versions_key_check check (key in ('intake', 'field', 'referral', 'trip', 'milestone', 'report'));
insert into public.config_versions (key, version, value, status, created_by_name) values
  ('milestone', 1, '{"steps": ["Assessment completed", "Education or career plan agreed", "Admission or enrolment"], "every_days": 30, "required": []}', 'active', 'Initial setting'),
  ('report', 1, '{"metrics": ["cases_with_plan", "referrals_admitted", "milestones_achieved", "welfare_closed"], "filters": ["period", "centre"], "required": []}', 'active', 'Initial setting');
drop policy config_read on public.config_versions;
create policy config_read on public.config_versions for select to authenticated
  using (public.my_role() in ('admin', 'district', 'registration', 'supervisor', 'training', 'counsellor'));

create function public.propose_config(p_key text, p_value jsonb) returns void
  language plpgsql security definer set search_path = '' as $$
declare v_name text; v_version int;
begin
  perform public.require_role('admin');
  perform pg_advisory_xact_lock(hashtext('config:' || p_key));
  if exists (select 1 from public.config_versions where key = p_key and status = 'draft') then raise exception 'draft_pending'; end if;
  select max(version) + 1 into v_version from public.config_versions where key = p_key;
  select name_en into v_name from public.profiles where id = auth.uid();
  insert into public.config_versions (key, version, value, created_by, created_by_name) values (p_key, v_version, p_value, auth.uid(), v_name);
  perform public.note('config.proposed', null, jsonb_build_object('key', p_key, 'version', v_version));
end $$;

create function public.propose_milestone_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_steps jsonb; v_days int := (p ->> 'every_days')::int;
begin
  select coalesce(jsonb_agg(btrim(s) order by n), '[]') into v_steps
  from regexp_split_to_table(coalesce(p ->> 'steps', ''), E'\n') with ordinality x(s, n) where btrim(s) <> '';
  if v_days is null or v_days not between 1 and 365 or jsonb_array_length(v_steps) not between 1 and 10
     or exists (select 1 from jsonb_array_elements_text(v_steps) s where length(s) not between 3 and 150) then
    raise exception 'invalid_value';
  end if;
  perform public.propose_config('milestone', jsonb_build_object('steps', v_steps, 'every_days', v_days, 'required', '[]'::jsonb));
  return '{}';
end $$;

create function public.propose_report_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_metrics jsonb := coalesce(p -> 'metrics', '[]'); v_filters jsonb := coalesce(p -> 'filters', '[]');
begin
  if jsonb_typeof(v_metrics) <> 'array' or jsonb_typeof(v_filters) <> 'array' or jsonb_array_length(v_metrics) = 0
     or exists (select 1 from jsonb_array_elements_text(v_metrics) m where m not in ('cases_with_plan', 'referrals_admitted', 'milestones_achieved', 'welfare_closed'))
     or exists (select 1 from jsonb_array_elements_text(v_filters) f where f not in ('period', 'centre')) then
    raise exception 'invalid_value';
  end if;
  perform public.propose_config('report', jsonb_build_object('metrics', v_metrics, 'filters', v_filters, 'required', '[]'::jsonb));
  return '{}';
end $$;

-- Counselling ------------------------------------------------------------------------------
create function public.case_note(p_case uuid, p_action text) returns void
  language sql security definer set search_path = '' as $$
  insert into public.case_events (case_id, action, by_name) select p_case, p_action, name_en from public.profiles where id = auth.uid();
  select public.note('counselling.' || p_action, null, jsonb_build_object('case', (select ref from public.counselling_cases where id = p_case))) $$;

-- The counsellor's own case, still open, locked until the transaction ends.
create function public.open_case_of(p_id uuid) returns public.counselling_cases
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases;
begin
  perform public.require_role('counsellor');
  select * into c from public.counselling_cases where id = p_id and centre_code = public.my_centre() for update;
  if c.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if c.status <> 'open' then raise exception 'case_closed'; end if;
  return c;
end $$;

create function public.list_dependents(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('counsellor');
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.name), '[]') from (
    select m.id, m.ref, m.name, m.relation, m.dob, m.education, m.needs, w.ref as worker_ref, w.name_en as worker_name,
      (select c.id from public.counselling_cases c where c.member_id = m.id and c.status = 'open') as case_id
    from public.household_members m join public.persons w on w.id = m.person_id
    where w.centre_code = public.my_centre() and w.status <> 'linked'
      and (coalesce(btrim(p ->> 'q'), '') = '' or strpos(lower(m.name || ' ' || m.ref || ' ' || w.name_en || ' ' || w.ref), lower(btrim(p ->> 'q'))) > 0)
    limit 100) x);
end $$;

create function public.open_case(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare m public.household_members; w public.persons; cfg public.config_versions; c public.counselling_cases;
begin
  perform public.require_role('counsellor');
  select * into m from public.household_members where id = nullif(p ->> 'member_id', '')::uuid;
  if m.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  w := public.editable_person(m.person_id);
  if p ->> 'consent' is distinct from 'true' then raise exception 'counselling_consent'; end if;
  if exists (select 1 from public.counselling_cases where member_id = m.id and status = 'open') then raise exception 'case_open'; end if;
  select * into cfg from public.config_versions where key = 'milestone' and status = 'active';
  insert into public.counselling_cases (centre_code, member_id, person_id, member_ref, member_name, worker_ref, concern, template_version, counsellor_name)
  select w.centre_code, m.id, w.id, m.ref, m.name, w.ref, btrim(p ->> 'concern'), cfg.version, name_en from public.profiles where id = auth.uid()
  returning * into c;
  -- The case keeps the milestones of the template in force when it was opened.
  insert into public.milestones (case_id, position, title, planned_on)
  select c.id, n, s, current_date + (n * (cfg.value ->> 'every_days')::int)::int
  from jsonb_array_elements_text(cfg.value -> 'steps') with ordinality x(s, n);
  perform public.case_note(c.id, 'opened');
  return jsonb_build_object('id', c.id);
end $$;

create function public.save_case_plan(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases;
begin
  c := public.open_case_of((p ->> 'case_id')::uuid);
  if length(btrim(coalesce(p ->> 'assessment', ''))) < 5 or length(btrim(coalesce(p ->> 'career_plan', ''))) < 5 then
    raise exception 'missing_fields:assessment,career_plan';
  end if;
  update public.counselling_cases set assessment = btrim(p ->> 'assessment'), interests = nullif(btrim(p ->> 'interests'), ''),
    education_goal = nullif(btrim(p ->> 'education_goal'), ''), vocational_goal = nullif(btrim(p ->> 'vocational_goal'), ''),
    career_plan = btrim(p ->> 'career_plan'), planned_at = coalesce(planned_at, now()) where id = c.id;
  perform public.case_note(c.id, 'plan_saved');
  return '{}';
end $$;

create function public.add_case_note(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases;
begin
  c := public.open_case_of((p ->> 'case_id')::uuid);
  insert into public.counselling_notes (case_id, note, by_name) select c.id, btrim(p ->> 'note'), name_en from public.profiles where id = auth.uid();
  perform public.case_note(c.id, 'note_added');
  return '{}';
end $$;

create function public.add_case_referral(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases;
begin
  c := public.open_case_of((p ->> 'case_id')::uuid);
  insert into public.case_referrals (case_id, kind, institution, programme, reason)
  values (c.id, p ->> 'kind', btrim(p ->> 'institution'), btrim(p ->> 'programme'), btrim(p ->> 'reason'));
  perform public.case_note(c.id, 'referred');
  return '{}';
end $$;

create function public.update_case_referral(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.case_referrals; v_status text := p ->> 'status'; v_evidence text := nullif(btrim(p ->> 'evidence'), '');
begin
  perform public.require_role('counsellor');
  select * into r from public.case_referrals where id = (p ->> 'referral_id')::uuid;
  perform public.open_case_of(r.case_id);
  if v_status is null or not (case r.status when 'proposed' then v_status in ('applied', 'withdrawn')
      when 'applied' then v_status in ('admitted', 'not_admitted', 'withdrawn')
      when 'admitted' then v_status in ('completed', 'withdrawn') else false end) then
    raise exception 'wrong_stage';
  end if;
  if v_status in ('admitted', 'completed') and length(coalesce(v_evidence, '')) < 3 then raise exception 'missing_fields:evidence'; end if;
  update public.case_referrals set status = v_status, evidence = coalesce(v_evidence, evidence), updated_at = now() where id = r.id;
  perform public.case_note(r.case_id, 'referral_' || v_status);
  return '{}';
end $$;

create function public.add_milestone(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases; v_on date := nullif(p ->> 'planned_on', '')::date;
begin
  c := public.open_case_of((p ->> 'case_id')::uuid);
  if v_on is null or v_on < current_date then raise exception 'date_past'; end if;
  insert into public.milestones (case_id, position, title, planned_on)
  select c.id, coalesce(max(position), 0) + 1, btrim(p ->> 'title'), v_on from public.milestones where case_id = c.id;
  perform public.case_note(c.id, 'milestone_added');
  return '{}';
end $$;

create function public.record_milestone(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare m public.milestones; v_status text := p ->> 'status'; v_note text := btrim(coalesce(p ->> 'note', ''));
  v_on date := nullif(p ->> 'achieved_on', '')::date; v_follow date := nullif(p ->> 'follow_up', '')::date;
begin
  perform public.require_role('counsellor');
  select * into m from public.milestones where id = (p ->> 'milestone_id')::uuid;
  perform public.open_case_of(m.case_id);
  if m.status = 'achieved' then raise exception 'already_decided'; end if;
  if v_status is null or v_status not in ('achieved', 'missed') then raise exception 'invalid_value'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  if v_status = 'achieved' and (v_on is null or v_on > current_date) then raise exception 'invalid_value'; end if;
  -- A missed milestone needs a date to follow it up.
  if v_status = 'missed' and (v_follow is null or v_follow < current_date) then raise exception 'missing_fields:follow_up'; end if;
  update public.milestones set status = v_status, note = v_note, achieved_on = case when v_status = 'achieved' then v_on end,
    follow_up = case when v_status = 'missed' then v_follow end where id = m.id;
  perform public.case_note(m.case_id, 'milestone_' || v_status);
  return '{}';
end $$;

create function public.close_case(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases; v_note text := btrim(coalesce(p ->> 'note', ''));
begin
  c := public.open_case_of((p ->> 'case_id')::uuid);
  if coalesce(p ->> 'outcome', '') = '' then raise exception 'invalid_value'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  if c.planned_at is null then raise exception 'plan_needed'; end if;
  update public.counselling_cases set status = 'closed', outcome = p ->> 'outcome', outcome_note = v_note, closed_at = now() where id = c.id;
  perform public.case_note(c.id, 'closed');
  return '{}';
end $$;

create function public.add_appointment(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases; v_at timestamptz := (nullif(p ->> 'starts_at', '')::timestamp) at time zone 'Asia/Kolkata';
begin
  c := public.open_case_of((p ->> 'case_id')::uuid);
  if v_at is null or v_at < now() then raise exception 'date_past'; end if;
  insert into public.appointments (centre_code, person_id, case_id, kind, starts_at, venue) values (c.centre_code, c.person_id, c.id, 'counselling', v_at, btrim(p ->> 'venue'));
  perform public.case_note(c.id, 'appointment_set');
  return '{}';
end $$;

create function public.set_appointment(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare a public.appointments;
begin
  perform public.require_role('counsellor');
  select * into a from public.appointments where id = (p ->> 'appointment_id')::uuid and centre_code = public.my_centre() for update;
  if a.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if a.status <> 'scheduled' then raise exception 'already_decided'; end if;
  if (p ->> 'status') is null or (p ->> 'status') not in ('attended', 'missed', 'cancelled') then raise exception 'invalid_value'; end if;
  update public.appointments set status = p ->> 'status' where id = a.id;
  perform public.case_note(a.case_id, 'appointment_' || (p ->> 'status'));
  return '{}';
end $$;

create function public.list_cases(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(c) || jsonb_build_object(
    'notes', (select coalesce(jsonb_agg(to_jsonb(n) order by n.id desc), '[]') from public.counselling_notes n where n.case_id = c.id),
    'referrals', (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at), '[]') from public.case_referrals r where r.case_id = c.id),
    'milestones', (select coalesce(jsonb_agg(to_jsonb(m) order by m.position), '[]') from public.milestones m where m.case_id = c.id),
    'appointments', (select coalesce(jsonb_agg(to_jsonb(a) order by a.starts_at), '[]') from public.appointments a where a.case_id = c.id),
    'events', (select coalesce(jsonb_agg(to_jsonb(e) order by e.id), '[]') from public.case_events e where e.case_id = c.id)
  ) order by c.status desc, c.ref desc), '[]') from public.counselling_cases c $$;

-- The worker's own appointments: time, place and kind only. No case, notes or concern.
create function public.my_appointments(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('worker');
  return (select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'kind', a.kind, 'starts_at', a.starts_at, 'venue', a.venue, 'status', a.status) order by a.starts_at desc), '[]')
    from public.appointments a where a.person_id = public.my_person());
end $$;

-- Reports -----------------------------------------------------------------------------------
-- Each measure is a list of records with whether each one counts. The figure is counted from that
-- list, so the dashboard, the query and the drill-through cannot disagree about what was counted.
-- Records carry references and status only: no names, assessment or notes.
create function public.measure_rows(p_metric text, p_centres text[], p_from date, p_to date)
  returns table (ref text, centre text, status text, counted boolean)
  language sql stable security definer set search_path = '' as $$
  select c.ref, c.centre_code, c.status, c.planned_at is not null from public.counselling_cases c
    where p_metric = 'cases_with_plan' and c.centre_code = any (p_centres) and (c.opened_at at time zone 'Asia/Kolkata')::date between p_from and p_to
  union all
  select c.ref || ' / ' || r.programme, c.centre_code, r.status, r.status in ('admitted', 'completed') from public.case_referrals r join public.counselling_cases c on c.id = r.case_id
    where p_metric = 'referrals_admitted' and c.centre_code = any (p_centres) and (r.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to
  union all
  select c.ref || ' / ' || m.position, c.centre_code, m.status, m.status = 'achieved' from public.milestones m join public.counselling_cases c on c.id = m.case_id
    where p_metric = 'milestones_achieved' and c.centre_code = any (p_centres) and m.planned_on between p_from and p_to
  union all
  select x.ref, x.centre_code, x.status, x.status = 'closed' from public.referrals x
    where p_metric = 'welfare_closed' and x.centre_code = any (p_centres) and (x.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to $$;

-- The caller's scope narrowed by the filters the approved rule permits.
create function public.report_scope(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare cfg public.config_versions; v_centres text[]; v_centre text := nullif(p ->> 'centre', '');
  v_from date := nullif(p ->> 'from', '')::date; v_to date := nullif(p ->> 'to', '')::date;
begin
  perform public.require_role('district', 'supervisor');
  select * into cfg from public.config_versions where key = 'report' and status = 'active';
  if (v_centre is not null and not cfg.value -> 'filters' ? 'centre') or ((v_from is not null or v_to is not null) and not cfg.value -> 'filters' ? 'period') then
    raise exception 'filter_not_permitted';
  end if;
  select array_agg(code order by code) into v_centres from public.centres
  where case when public.my_role() = 'district' then district = public.my_district() else code = public.my_centre() end;
  if v_centre is not null then
    if not v_centre = any (v_centres) then raise exception using errcode = '42501', message = 'not_permitted'; end if;
    v_centres := array[v_centre];
  end if;
  if v_from > v_to then raise exception 'invalid_value'; end if;
  return jsonb_build_object('centres', to_jsonb(v_centres), 'from', coalesce(v_from, date '2000-01-01'), 'to', coalesce(v_to, date '2100-01-01'),
    'metrics', cfg.value -> 'metrics', 'filters', cfg.value -> 'filters', 'version', cfg.version,
    'available', (select jsonb_agg(jsonb_build_object('code', code, 'name_en', name_en, 'name_te', name_te) order by code) from public.centres
      where case when public.my_role() = 'district' then district = public.my_district() else code = public.my_centre() end));
end $$;

create function public.measure(p_metric text, s jsonb) returns jsonb
  language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('metric', p_metric, 'numerator', count(*) filter (where counted), 'denominator', count(*),
    'rows', coalesce(jsonb_agg(jsonb_build_object('ref', ref, 'centre', centre, 'status', status, 'counted', counted) order by ref), '[]'))
  from public.measure_rows(p_metric, array(select jsonb_array_elements_text(s -> 'centres')), (s ->> 'from')::date, (s ->> 'to')::date) $$;

create function public.mis_report(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare s jsonb := public.report_scope(p);
begin
  return s || jsonb_build_object('as_of', now(), 'figures',
    (select jsonb_agg(public.measure(m, s) order by n) from jsonb_array_elements_text(s -> 'metrics') with ordinality x(m, n)));
end $$;

create function public.governed_query(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare s jsonb; v_metric text := p ->> 'metric'; result jsonb; board jsonb;
begin
  perform public.require_role('district');
  s := public.report_scope(p);
  if v_metric is null or not s -> 'metrics' ? v_metric then raise exception 'metric_not_permitted'; end if;
  result := public.measure(v_metric, s);
  -- Reconciliation: the same figure as the dashboard reports it for the same filters.
  select f into board from jsonb_array_elements(public.mis_report(p) -> 'figures') f where f ->> 'metric' = v_metric;
  perform public.note('query.run', null, jsonb_build_object('reason', v_metric));
  return s || result || jsonb_build_object('as_of', now(), 'dashboard', board - 'rows',
    'reconciled', board -> 'numerator' = result -> 'numerator' and board -> 'denominator' = result -> 'denominator');
end $$;

do $$
declare f text;
begin
  foreach f in array array['propose_milestone_config', 'propose_report_config', 'list_dependents', 'open_case', 'save_case_plan', 'add_case_note',
    'add_case_referral', 'update_case_referral', 'add_milestone', 'record_milestone', 'close_case', 'add_appointment', 'set_appointment',
    'list_cases', 'my_appointments', 'mis_report', 'governed_query'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
  foreach f in array array['propose_config', 'case_note', 'open_case_of', 'measure_rows', 'report_scope', 'measure'] loop
    execute format('revoke execute on function public.%I from public, anon, authenticated', f);
  end loop;
end $$;
