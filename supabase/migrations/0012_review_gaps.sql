-- Review gaps after DEM-01 to DEM-04:
-- follow-ups in the owner's work queue, the department officer's view of every referral,
-- a system-issued acknowledgement number, wages with an amount and period,
-- accepted-on and a joining date that may be in the future, and odometer readings on trips.

-- 1. Development plan follow-ups for the person responsible -----------------------------------
create or replace function public.list_follow_ups(p jsonb default '{}') returns jsonb
  language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'person_id', x.id, 'ref', x.ref, 'name_en', x.name_en, 'name_te', x.name_te,
    'goal', i.goal, 'action', i.action, 'follow_up', i.follow_up, 'overdue', i.follow_up < current_date) order by i.follow_up), '[]')
  from public.plan_items i
  join public.persons x on x.id = i.person_id
  join public.profiles pr on pr.id = auth.uid() and pr.active
  where i.status = 'open' and x.status <> 'linked' and x.centre_code = pr.centre_code and i.owner = pr.name_en $$;
revoke execute on function public.list_follow_ups(jsonb) from public, anon;
grant execute on function public.list_follow_ups(jsonb) to authenticated;

-- 2. The department officer account serves every department ------------------------------------
-- A department officer with no department set sees all; one with a department sees only that.
update public.profiles set department = null where role = 'department';

drop policy referrals_read on public.referrals;
create policy referrals_read on public.referrals for select to authenticated using (
  (public.my_role() in ('facilitation', 'supervisor') and centre_code = public.my_centre())
  or (public.my_role() = 'department' and (public.my_department() is null or department = public.my_department()))
  or (public.my_role() = 'district' and centre_code in (select c.code from public.centres c where c.district = public.my_district()))
  or (public.my_role() = 'worker' and person_id = public.my_person()));

create or replace function public.actionable_referral(p_id uuid) returns public.referrals
  language plpgsql security definer set search_path = '' as $$
declare r public.referrals;
begin
  select * into r from public.referrals x where x.id = p_id and (
    (public.my_role() in ('facilitation', 'supervisor') and x.centre_code = public.my_centre())
    or (public.my_role() = 'department' and (public.my_department() is null or x.department = public.my_department()))
    or (public.my_role() = 'district' and x.centre_code in (select c.code from public.centres c where c.district = public.my_district())))
  for update;
  if r.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return r;
end $$;

-- 3. Acknowledgement number: the system issues one unless the department gives its own ----------
create or replace function public.department_action(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.referrals; v_action text := p ->> 'action_taken'; v_note text := btrim(coalesce(p ->> 'note', '')); v_ack text;
begin
  perform public.require_role('department');
  r := public.actionable_referral((p ->> 'referral_id')::uuid);
  if v_action = 'acknowledge' then
    if r.status <> 'submitted' then raise exception 'wrong_stage'; end if;
    v_ack := nullif(btrim(coalesce(p ->> 'ack_reference', '')), '');
    if v_ack is not null and length(v_ack) < 3 then raise exception 'missing_fields:ack_reference'; end if;
    v_ack := coalesce(v_ack, 'ACK/' || upper(left(r.department, 3)) || '/' || to_char(now(), 'YYYY') || '/' || substr(r.ref, 5));
    update public.referrals set status = 'acknowledged', ack_reference = v_ack, acknowledged_at = now() where id = r.id;
    perform public.referral_event(r.id, 'acknowledged', v_ack);
  elsif v_action = 'return' then
    if r.status not in ('submitted', 'acknowledged') then raise exception 'wrong_stage'; end if;
    if length(v_note) < 5 then raise exception 'reason_required'; end if;
    update public.referrals set status = 'returned', deficiency = v_note, resubmission = null, paused_at = now() where id = r.id;
    perform public.referral_event(r.id, 'returned', v_note);
  elsif v_action = 'decide' then
    if r.status <> 'acknowledged' then raise exception 'wrong_stage'; end if;
    if length(v_note) < 5 then raise exception 'reason_required'; end if;
    if length(btrim(coalesce(p ->> 'evidence', ''))) < 3 then raise exception 'missing_fields:evidence'; end if;
    update public.referrals set status = 'decided', outcome = p ->> 'outcome', outcome_note = v_note, outcome_evidence = btrim(p ->> 'evidence'), decided_at = now() where id = r.id;
    perform public.referral_event(r.id, 'decided', v_note);
  else
    raise exception 'invalid_value';
  end if;
  return '{}';
end $$;

-- 4. Wage as an amount and a period ------------------------------------------------------------
alter table public.vacancies add column wage_amount numeric(10, 2) check (wage_amount > 0);
alter table public.vacancies add column wage_period text check (wage_period in ('day', 'week', 'month'));

create or replace function public.add_vacancy(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare e public.employers; v_amount numeric := nullif(btrim(p ->> 'wage_amount'), '')::numeric; v_period text := nullif(p ->> 'wage_period', ''); v_wage text;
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
  if v_amount is not null then
    if v_amount <= 0 or v_period is null or v_period not in ('day', 'week', 'month') then raise exception 'invalid_value'; end if;
    v_wage := '₹' || trim_scale(v_amount)::text || ' per ' || v_period;
  else
    v_wage := btrim(p ->> 'wage');
  end if;
  insert into public.vacancies (centre_code, employer_id, worksite_id, job_role, skills, wage, wage_amount, wage_period, location, positions)
  values (e.centre_code, e.id, nullif(p ->> 'worksite_id', '')::uuid, btrim(p ->> 'job_role'), nullif(btrim(p ->> 'skills'), ''),
    v_wage, v_amount, case when v_amount is not null then v_period end, btrim(p ->> 'location'), (p ->> 'positions')::int);
  perform public.note('vacancy.added', null, jsonb_build_object('role', btrim(p ->> 'job_role')));
  return '{}';
end $$;

-- 5. Offers: when the worker accepted, and a joining date that may be ahead --------------------
alter table public.offers add column accepted_at timestamptz;
update public.offers set accepted_at = updated_at where status in ('accepted', 'joined', 'not_joined');

create or replace function public.respond_offer(p jsonb) returns jsonb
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
  update public.offers set status = v_answer, updated_at = now(), accepted_at = case when v_answer = 'accepted' then now() end where id = o.id;
  perform public.note('offer.' || v_answer, o.person_id, jsonb_build_object('offer', o.ref));
  return '{}';
end $$;

-- A joining date in the future is kept as the date the worker will join; the offer becomes
-- "joined" only when the date has come.
create or replace function public.offer_step(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare o public.offers; v_step text := p ->> 'step'; v_status text; v_date date; v_event text;
begin
  perform public.require_role('employment', 'employer');
  select * into o from public.offers x where x.id = (p ->> 'offer_id')::uuid
    and ((public.my_role() = 'employment' and x.centre_code = public.my_centre()) or public.own_vacancy(x.vacancy_id)) for update;
  if o.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  v_status := v_step;
  v_event := v_step;
  if v_step in ('offered', 'not_selected') then
    if o.status <> 'referred' then raise exception 'wrong_stage'; end if;
  elsif v_step in ('joined', 'not_joined') then
    if o.status <> 'accepted' then raise exception 'wrong_stage'; end if;
    if v_step = 'joined' then
      v_date := nullif(p ->> 'joined_on', '')::date;
      if v_date is null or v_date < coalesce(o.accepted_at, o.updated_at)::date then raise exception 'invalid_value'; end if;
      if length(btrim(coalesce(p ->> 'evidence', ''))) < 3 then raise exception 'missing_fields:evidence'; end if;
      if v_date > current_date then v_status := 'accepted'; v_event := 'joining_scheduled'; end if;
    elsif length(btrim(coalesce(p ->> 'note', ''))) < 5 then raise exception 'reason_required';
    end if;
  else
    raise exception 'invalid_value';
  end if;
  update public.offers set status = v_status, note = coalesce(nullif(btrim(p ->> 'note'), ''), note),
    joined_on = case when v_step = 'joined' then v_date end,
    joining_evidence = case when v_step = 'joined' then btrim(p ->> 'evidence') end, updated_at = now() where id = o.id;
  perform public.note('offer.' || v_event, o.person_id, jsonb_build_object('offer', o.ref));
  return '{}';
end $$;

-- The employer sees the name of the job mela behind an offer on their own vacancy, not the mela itself.
create function public.event_name(e uuid) returns text
  language sql stable security definer set search_path = '' as $$ select name from public.job_events where id = e $$;

create or replace function public.list_offers(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(o) || jsonb_build_object('job_role', v.job_role, 'wage', v.wage, 'wage_amount', v.wage_amount, 'wage_period', v.wage_period,
    'location', v.location, 'vacancy', v.ref, 'employer', e.name, 'event', public.event_name(o.event_id)) order by o.ref desc), '[]')
  from public.offers o
  left join public.vacancies v on v.id = o.vacancy_id
  left join public.employers e on e.id = v.employer_id $$;
revoke execute on function public.event_name(uuid) from public, anon;
grant execute on function public.event_name(uuid) to authenticated;

-- 6. Trips: odometer readings at departure and on arrival --------------------------------------
alter table public.trips add column odometer_out int check (odometer_out >= 0);
alter table public.trips add column odometer_in int check (odometer_in >= 0);

create or replace function public.record_departure(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips; ids uuid[]; v_out int := nullif(btrim(p ->> 'odometer_out'), '')::int;
begin
  perform public.require_role('training');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status <> 'authorised' then raise exception 'not_authorised'; end if;
  if v_out is null then raise exception 'missing_fields:odometer_out'; end if;
  if v_out < 0 then raise exception 'invalid_value'; end if;
  -- Documents are checked again on the day.
  if t.licence_until < current_date then raise exception 'licence_expired'; end if;
  if t.fitness_until < current_date then raise exception 'fitness_expired'; end if;
  select coalesce(array_agg(x::uuid), '{}') into ids from jsonb_array_elements_text(coalesce(p -> 'boarded', '[]')) x;
  if cardinality(ids) = 0 then raise exception 'no_passengers'; end if;
  if exists (select 1 from unnest(ids) i where not exists (select 1 from public.trip_passengers where trip_id = t.id and person_id = i)) then raise exception 'not_enrolled'; end if;
  update public.trip_passengers set outward = case when person_id = any (ids) then 'boarded' else 'did_not_travel' end,
    back = case when person_id = any (ids) then 'pending' else 'not_applicable' end where trip_id = t.id;
  update public.trips set status = 'departed', departed_at = now(), odometer_out = v_out where id = t.id;
  perform public.note('trip.departed', null, jsonb_build_object('trip', t.ref, 'boarded', cardinality(ids)));
  return '{}';
end $$;

create or replace function public.complete_trip(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips; v_in int := nullif(btrim(p ->> 'odometer_in'), '')::int;
begin
  perform public.require_role('training');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status <> 'departed' then raise exception 'wrong_stage'; end if;
  if exists (select 1 from public.trip_passengers where trip_id = t.id and outward = 'boarded' and back = 'pending') then raise exception 'unaccounted'; end if;
  if v_in is null then raise exception 'missing_fields:odometer_in'; end if;
  if v_in < t.odometer_out then raise exception 'reading_lower'; end if;
  update public.trips set status = 'completed', completed_at = now(), odometer_in = v_in where id = t.id;
  perform public.note('trip.completed', null, jsonb_build_object('trip', t.ref, 'km', v_in - t.odometer_out));
  return '{}';
end $$;

-- The same grants as the functions they replace.
do $$
declare f text;
begin
  foreach f in array array['add_vacancy', 'respond_offer', 'offer_step', 'list_offers', 'record_departure', 'complete_trip', 'department_action'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
  execute 'revoke execute on function public.actionable_referral(uuid) from public, anon, authenticated';
end $$;

-- The account setup script records starting wages with their amount.
grant select, insert, update on public.vacancies to service_role;
grant insert on public.plan_items to service_role;
