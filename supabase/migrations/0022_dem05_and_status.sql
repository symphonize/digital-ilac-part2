-- Dependent counselling as RFP submodules 13.1 to 13.6 set it out: intake, appointments with mode and mentor, a
-- session record, interest and pathway assessment, the Individual Education and Career Plan with the learner's
-- choice and its review, follow-up with deadlines, KPI-34 to KPI-37, and an action summary for coordinators that
-- carries no names or notes. Also: the public status check answers for applications still waiting.

alter table public.counselling_cases
  add column education_stage text check (length(education_stage) <= 120),
  add column aspirations text check (length(aspirations) <= 500),
  add column challenges text check (length(challenges) <= 500),
  add column risk text check (risk in ('none', 'irregular', 'dropout_risk', 'dropped_out')),
  add column age_verified boolean not null default false,
  add column intake_at timestamptz,
  add column pathway_options text check (length(pathway_options) <= 500),
  add column learner_choice text check (length(learner_choice) <= 300),
  add column review_due date,
  add column reviewed_at timestamptz,
  add column review_note text check (length(review_note) <= 500);

alter table public.appointments
  add column mode text not null default 'individual' check (mode in ('individual', 'group')),
  add column mentor text check (length(mentor) <= 120),
  add column discussed text check (length(discussed) <= 1000),
  add column advice text check (length(advice) <= 1000),
  add column follow_up_on date;

alter table public.case_referrals drop constraint case_referrals_kind_check;
alter table public.case_referrals add constraint case_referrals_kind_check
  check (kind in ('education', 'vocational', 'scholarship', 'residential', 'apprenticeship'));

-- 13.1 Intake ---------------------------------------------------------------------------------------
create function public.save_case_intake(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases;
begin
  c := public.open_case_of((p ->> 'case_id')::uuid);
  if length(btrim(coalesce(p ->> 'education_stage', ''))) < 2 or length(btrim(coalesce(p ->> 'aspirations', ''))) < 5 then
    raise exception 'missing_fields:education_stage,aspirations';
  end if;
  update public.counselling_cases set education_stage = btrim(p ->> 'education_stage'), aspirations = btrim(p ->> 'aspirations'),
    challenges = nullif(btrim(p ->> 'challenges'), ''), risk = coalesce(nullif(p ->> 'risk', ''), 'none'),
    age_verified = coalesce(p ->> 'age_verified' = 'true', false), intake_at = coalesce(intake_at, now()) where id = c.id;
  perform public.case_note(c.id, 'intake_saved');
  return '{}';
end $$;

-- 13.2 Appointments carry the mode and the responsible mentor ----------------------------------------
alter function public.add_appointment(jsonb) rename to add_appointment_slot;
create function public.add_appointment(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.add_appointment_slot(p);
begin
  update public.appointments set mode = coalesce(nullif(p ->> 'mode', ''), 'individual'),
    mentor = coalesce(nullif(btrim(p ->> 'mentor'), ''), (select name_en from public.profiles where id = auth.uid()))
  where id = (select a.id from public.appointments a where a.case_id = (p ->> 'case_id')::uuid and a.mentor is null
    and a.starts_at = (p ->> 'starts_at')::timestamp at time zone 'Asia/Kolkata' limit 1);
  return result;
end $$;

-- 13.3 The session: what was discussed and advised. Recording it marks the appointment attended.
create function public.record_session(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare a public.appointments; v_next date := nullif(p ->> 'follow_up_on', '')::date;
begin
  perform public.require_role('counsellor');
  select * into a from public.appointments where id = (p ->> 'appointment_id')::uuid and centre_code = public.my_centre() for update;
  if a.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  perform public.open_case_of(a.case_id);
  if a.status not in ('scheduled', 'attended') or a.discussed is not null then raise exception 'already_decided'; end if;
  if length(btrim(coalesce(p ->> 'discussed', ''))) < 5 or length(btrim(coalesce(p ->> 'advice', ''))) < 5 or v_next is null then
    raise exception 'missing_fields:discussed,advice,follow_up_on';
  end if;
  if v_next < current_date then raise exception 'date_past'; end if;
  update public.appointments set status = 'attended', discussed = btrim(p ->> 'discussed'), advice = btrim(p ->> 'advice'), follow_up_on = v_next where id = a.id;
  perform public.case_note(a.case_id, 'session_recorded');
  return '{}';
end $$;

-- 13.4 and 13.5 Assessment, the plan with the learner's choice, and its review ------------------------
alter function public.save_case_plan(jsonb) rename to save_case_plan_core;
create function public.save_case_plan(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.save_case_plan_core(p); v_due date := nullif(p ->> 'review_due', '')::date;
begin
  if v_due < current_date then raise exception 'date_past'; end if;
  update public.counselling_cases set pathway_options = coalesce(nullif(btrim(p ->> 'pathway_options'), ''), pathway_options),
    learner_choice = coalesce(nullif(btrim(p ->> 'learner_choice'), ''), learner_choice), review_due = coalesce(v_due, review_due)
  where id = (p ->> 'case_id')::uuid;
  return result;
end $$;

create function public.review_case_plan(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases; v_due date := nullif(p ->> 'review_due', '')::date; v_note text := btrim(coalesce(p ->> 'review_note', ''));
begin
  c := public.open_case_of((p ->> 'case_id')::uuid);
  if c.planned_at is null then raise exception 'plan_needed'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  if v_due is null or v_due < current_date then raise exception 'date_past'; end if;
  update public.counselling_cases set reviewed_at = now(), review_note = v_note, review_due = v_due where id = c.id;
  perform public.case_note(c.id, 'plan_reviewed');
  return '{}';
end $$;

-- Coordinators see only what is needed to follow up: references, the next action and its date. -------
create function public.case_actions(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('district', 'supervisor');
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.overdue desc, x.due), '[]') from (
    select c.ref, c.worker_ref, c.centre_code as centre, m.title as action, coalesce(m.follow_up, m.planned_on) as due,
      coalesce(m.follow_up, m.planned_on) < current_date or m.status = 'missed' as overdue, m.status
    from public.counselling_cases c
    join lateral (select * from public.milestones y where y.case_id = c.id and y.status <> 'achieved' order by y.position limit 1) m on true
    where c.status = 'open' and c.centre_code in (select code from public.centres
      where case when public.my_role() = 'district' then district = public.my_district() else code = public.my_centre() end)) x);
end $$;

-- DB-11 and KPI-34 to KPI-37 ------------------------------------------------------------------------
create or replace function public.measure_rows(p_metric text, p_centres text[], p_from date, p_to date)
  returns table (ref text, centre text, status text, counted boolean)
  language sql stable security definer set search_path = '' as $$
  select c.ref, c.centre_code, c.status,
      case p_metric
        when 'dependents_counselled' then exists (select 1 from public.appointments a where a.case_id = c.id and a.status = 'attended')
        when 'interest_assessed' then c.planned_at is not null and (c.interests is not null or c.pathway_options is not null)
        else c.planned_at is not null end
    from public.counselling_cases c
    where p_metric in ('cases_with_plan', 'dependents_counselled', 'interest_assessed', 'iecp_prepared')
      and c.centre_code = any (p_centres) and (c.opened_at at time zone 'Asia/Kolkata')::date between p_from and p_to
  union all
  -- Cancelled appointments are not counted as scheduled.
  select c.ref || ' / ' || to_char(a.starts_at at time zone 'Asia/Kolkata', 'DD-MM HH24:MI'), c.centre_code, a.status, a.status = 'attended'
    from public.appointments a join public.counselling_cases c on c.id = a.case_id
    where p_metric = 'appointments_completed' and a.status <> 'cancelled' and c.centre_code = any (p_centres) and (a.starts_at at time zone 'Asia/Kolkata')::date between p_from and p_to
  union all
  select c.ref || ' / ' || r.programme, c.centre_code, r.status, r.status in ('admitted', 'completed') from public.case_referrals r join public.counselling_cases c on c.id = r.case_id
    where p_metric = 'referrals_admitted' and r.kind in ('education', 'vocational') and c.centre_code = any (p_centres) and (r.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to
  union all
  select c.ref || ' / ' || m.position, c.centre_code, m.status, m.status = 'achieved' from public.milestones m join public.counselling_cases c on c.id = m.case_id
    where p_metric = 'milestones_achieved' and c.centre_code = any (p_centres) and m.planned_on between p_from and p_to
  union all
  select x.ref, x.centre_code, x.status, x.status = 'closed' from public.referrals x
    where p_metric = 'welfare_closed' and x.centre_code = any (p_centres) and (x.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to $$;

create or replace function public.propose_report_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_metrics jsonb := coalesce(p -> 'metrics', '[]'); v_filters jsonb := coalesce(p -> 'filters', '[]');
begin
  if jsonb_typeof(v_metrics) <> 'array' or jsonb_typeof(v_filters) <> 'array' or jsonb_array_length(v_metrics) = 0
     or exists (select 1 from jsonb_array_elements_text(v_metrics) m where m not in ('dependents_counselled', 'appointments_completed', 'interest_assessed', 'iecp_prepared',
       'cases_with_plan', 'referrals_admitted', 'milestones_achieved', 'welfare_closed'))
     or exists (select 1 from jsonb_array_elements_text(v_filters) f where f not in ('period', 'centre')) then
    raise exception 'invalid_value';
  end if;
  perform public.propose_config('report', jsonb_build_object('metrics', v_metrics, 'filters', v_filters, 'required', '[]'::jsonb));
  return '{}';
end $$;

-- The four dependent counselling indicators join the report rule in force.
do $$
declare v public.config_versions;
begin
  select * into v from public.config_versions where key = 'report' and status = 'active';
  update public.config_versions set status = 'retired' where id = v.id;
  insert into public.config_versions (key, version, value, status, created_by_name)
  values ('report', (select max(version) + 1 from public.config_versions where key = 'report'),
    jsonb_set(v.value, '{metrics}', '["dependents_counselled", "appointments_completed", "interest_assessed", "iecp_prepared", "referrals_admitted", "milestones_achieved", "welfare_closed"]'),
    'active', 'Dependent counselling indicators');
end $$;

-- The public status check: a Board registration, or else the application still being dealt with. ------
alter function public.check_bocw_status(jsonb) rename to check_bocw_registration;
create function public.check_bocw_status(p jsonb) returns jsonb
  language sql stable security definer set search_path = '' as $$
  select coalesce(
    public.check_bocw_registration(p) || '{"status": "registered"}',
    (select jsonb_build_object('status', a.status, 'name', x.name_en, 'application_no', a.worker_no, 'trade', coalesce(x.occupation, a.form ->> 'trade'),
        'applied_on', (a.created_at at time zone 'Asia/Kolkata')::date, 'district', c.district, 'office', regexp_replace(c.name_en, '^ILAC ', ''))
      from public.bocw_applications a
      join public.persons x on x.id = a.person_id
      join public.centres c on c.code = x.centre_code
      where x.status <> 'linked' and a.status in ('pending', 'returned', 'rejected') and case p ->> 'by'
          when 'registration' then upper(a.worker_no) = upper(btrim(p ->> 'value'))
          when 'mobile' then (p ->> 'value') ~ '^[6-9][0-9]{9}$' and x.mobile = p ->> 'value'
          when 'aadhaar' then (p ->> 'value') ~ '^[0-9]{12}$' and a.aadhaar_mark = public.bocw_mark(p ->> 'value')
          else false end
      order by a.created_at desc limit 1)) $$;

do $$
declare f text;
begin
  foreach f in array array['add_appointment_slot', 'save_case_plan_core', 'check_bocw_registration'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon, authenticated', f);
  end loop;
  foreach f in array array['save_case_intake', 'add_appointment', 'record_session', 'save_case_plan', 'review_case_plan', 'case_actions'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon', f);
    execute format('grant execute on function public.%I(jsonb) to authenticated', f);
  end loop;
  execute 'revoke execute on function public.check_bocw_status(jsonb) from public';
  execute 'grant execute on function public.check_bocw_status(jsonb) to anon, authenticated';
end $$;
