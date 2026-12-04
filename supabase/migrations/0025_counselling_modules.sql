-- Counselling as separate modules: assessment and education plan are saved on their own, sessions can be corrected and
-- rescheduled, an outcome is submitted to the Centre supervisor who validates, returns or rejects it, scholarship
-- application, sanction and receipt keep their own dates, and the timeline and monitoring views read the same records.

alter table public.case_referrals
  add column validation text not null default 'none' check (validation in ('none', 'submitted', 'validated', 'returned', 'rejected')),
  add column submitted_at timestamptz,
  add column applied_on date,
  add column sanctioned_on date,
  add column received_on date;

-- Outcomes already waiting or validated keep their place.
update public.case_referrals set validation = case when verified_at is not null then 'validated' else 'submitted' end,
  submitted_at = case when verified_at is null then updated_at end
where status in ('offered', 'admitted', 'completed', 'sanctioned', 'received');
update public.case_referrals set applied_on = (updated_at at time zone 'Asia/Kolkata')::date where status = 'applied';
update public.case_referrals set sanctioned_on = (updated_at at time zone 'Asia/Kolkata')::date where status = 'sanctioned';
update public.case_referrals set received_on = (updated_at at time zone 'Asia/Kolkata')::date where status = 'received';

-- Profile: assessment on its own ------------------------------------------------------------------
create function public.save_assessment(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases;
begin
  c := public.open_case_of((p ->> 'case_id')::uuid);
  if length(btrim(coalesce(p ->> 'assessment', ''))) < 5 or btrim(coalesce(p ->> 'interests', '')) = '' then raise exception 'missing_fields:assessment,interests'; end if;
  update public.counselling_cases set assessment = btrim(p ->> 'assessment'), interests = btrim(p ->> 'interests'),
    pathway_options = nullif(btrim(p ->> 'pathway_options'), ''), vocational_goal = nullif(btrim(p ->> 'vocational_goal'), ''),
    education_goal = nullif(btrim(p ->> 'education_goal'), '') where id = c.id;
  perform public.case_note(c.id, 'assessment_saved');
  return '{}';
end $$;

-- Plan: the education action plan on its own ------------------------------------------------------
create function public.save_education_plan(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases; v_due date := nullif(p ->> 'review_due', '')::date; v_on date := nullif(p ->> 'guardian_ack_on', '')::date;
begin
  c := public.open_case_of((p ->> 'case_id')::uuid);
  if length(btrim(coalesce(p ->> 'career_plan', ''))) < 5 or btrim(coalesce(p ->> 'learner_choice', '')) = '' then raise exception 'missing_fields:career_plan,learner_choice'; end if;
  if v_due is null then raise exception 'missing_fields:review_due'; end if;
  if v_due < current_date then raise exception 'date_past'; end if;
  if v_on > current_date then raise exception 'invalid_value'; end if;
  update public.counselling_cases set career_plan = btrim(p ->> 'career_plan'), learner_choice = btrim(p ->> 'learner_choice'), review_due = v_due,
    follow_up_officer = nullif(btrim(p ->> 'follow_up_officer'), ''), guardian_ack_by = nullif(btrim(p ->> 'guardian_ack_by'), ''), guardian_ack_on = v_on,
    planned_at = coalesce(planned_at, now()) where id = c.id;
  perform public.case_note(c.id, 'plan_saved');
  return '{}';
end $$;

-- Sessions: a record can be corrected, a meeting rescheduled --------------------------------------
create or replace function public.record_session(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare a public.appointments; v_next date := nullif(p ->> 'follow_up_on', '')::date; v_again boolean;
begin
  perform public.require_role('counsellor');
  select * into a from public.appointments where id = (p ->> 'appointment_id')::uuid and centre_code = public.my_centre() for update;
  if a.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  perform public.open_case_of(a.case_id);
  if a.status not in ('scheduled', 'attended') then raise exception 'already_decided'; end if;
  if length(btrim(coalesce(p ->> 'discussed', ''))) < 5 or length(btrim(coalesce(p ->> 'advice', ''))) < 5 or v_next is null then
    raise exception 'missing_fields:discussed,advice,follow_up_on';
  end if;
  v_again := a.discussed is not null;
  if not v_again and v_next < current_date then raise exception 'date_past'; end if;
  update public.appointments set status = 'attended', discussed = btrim(p ->> 'discussed'), advice = btrim(p ->> 'advice'), follow_up_on = v_next where id = a.id;
  perform public.case_note(a.case_id, case when v_again then 'session_updated' else 'session_recorded' end);
  return '{}';
end $$;

create function public.reschedule_appointment(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare a public.appointments; v_at timestamptz := (nullif(p ->> 'starts_at', '')::timestamp) at time zone 'Asia/Kolkata'; v_venue text := btrim(coalesce(p ->> 'venue', ''));
begin
  perform public.require_role('counsellor');
  select * into a from public.appointments where id = (p ->> 'appointment_id')::uuid and centre_code = public.my_centre() for update;
  if a.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  perform public.open_case_of(a.case_id);
  if a.status <> 'scheduled' then raise exception 'already_decided'; end if;
  if v_at is null or v_venue = '' then raise exception 'missing_fields:starts_at,venue'; end if;
  if v_at < now() then raise exception 'date_past'; end if;
  update public.appointments set starts_at = v_at, venue = v_venue where id = a.id;
  perform public.case_note(a.case_id, 'appointment_rescheduled');
  return '{}';
end $$;

-- Referrals: stages, then an explicit submission for validation -----------------------------------
alter function public.update_case_referral(jsonb) rename to update_case_referral_stage;
create function public.update_case_referral(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.case_referrals; result jsonb; v_status text := p ->> 'status'; v_today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  perform public.require_role('counsellor');
  select * into r from public.case_referrals where id = (p ->> 'referral_id')::uuid;
  if r.validation = 'submitted' then raise exception 'awaiting_validation'; end if;
  result := public.update_case_referral_stage(p);
  update public.case_referrals set validation = 'none', submitted_at = null,
    applied_on = case when v_status = 'applied' then v_today else applied_on end,
    sanctioned_on = case when v_status = 'sanctioned' then v_today else sanctioned_on end,
    received_on = case when v_status = 'received' then v_today else received_on end
  where id = r.id;
  return result;
end $$;

create function public.submit_outcome(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.case_referrals; v_evidence text := nullif(btrim(p ->> 'evidence'), '');
begin
  perform public.require_role('counsellor');
  select * into r from public.case_referrals where id = (p ->> 'referral_id')::uuid for update;
  perform public.open_case_of(r.case_id);
  if r.status not in ('offered', 'admitted', 'completed', 'sanctioned', 'received') or r.validation not in ('none', 'returned') then raise exception 'wrong_stage'; end if;
  if coalesce(v_evidence, r.evidence) is null then raise exception 'missing_fields:evidence'; end if;
  if coalesce(p ->> 'evidence_file', '') <> '' then
    if (p ->> 'evidence_file') !~ '^data:(image/(jpeg|png|webp)|application/pdf);base64,' then raise exception 'invalid_file'; end if;
    if length(p ->> 'evidence_file') > 900000 then raise exception 'file_too_large'; end if;
  end if;
  update public.case_referrals set validation = 'submitted', submitted_at = now(), evidence = coalesce(v_evidence, evidence),
    evidence_file = coalesce(nullif(p ->> 'evidence_file', ''), evidence_file),
    evidence_name = case when coalesce(p ->> 'evidence_file', '') = '' then evidence_name else left(coalesce(nullif(btrim(p ->> 'evidence_name'), ''), 'proof'), 200) end
  where id = r.id;
  perform public.case_note(r.case_id, 'outcome_submitted');
  return '{}';
end $$;

create or replace function public.verify_outcome(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.case_referrals; v_note text := btrim(coalesce(p ->> 'note', '')); v_choice text := coalesce(nullif(p ->> 'decision', ''), 'validated');
begin
  perform public.require_role('supervisor');
  select y.* into r from public.case_referrals y join public.counselling_cases c on c.id = y.case_id
    where y.id = (p ->> 'referral_id')::uuid and c.centre_code = public.my_centre() for update of y;
  if r.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if v_choice not in ('validated', 'returned', 'rejected') then raise exception 'invalid_value'; end if;
  if r.validation <> 'submitted' then raise exception 'wrong_stage'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  update public.case_referrals set validation = v_choice, verify_note = v_note,
    verified_by = case when v_choice = 'validated' then (select name_en from public.profiles where id = auth.uid()) end,
    verified_at = case when v_choice = 'validated' then now() end
  where id = r.id;
  perform public.case_note(r.case_id, 'outcome_' || case v_choice when 'validated' then 'verified' else v_choice end);
  return '{}';
end $$;

create or replace function public.list_outcomes(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('supervisor', 'district');
  return (select coalesce(jsonb_agg(to_jsonb(x) order by (x.validation = 'submitted') desc, x.updated_at desc), '[]') from (
    select r.id, c.ref as case_ref, c.id as case_id, c.member_ref, c.worker_ref, c.centre_code as centre, r.kind, r.institution, r.programme, r.scheme, r.status,
      r.application_ref, r.receipt_ref, r.evidence, r.evidence_file is not null as has_file, r.validation, r.verify_note, r.submitted_at, r.verified_by, r.verified_at, r.updated_at
    from public.case_referrals r join public.counselling_cases c on c.id = r.case_id
    where r.validation <> 'none' and c.centre_code in (select code from public.centres
      where case when public.my_role() = 'district' then district = public.my_district() else code = public.my_centre() end)) x);
end $$;

-- A dependent's service history, in order. Advice, discussion and confidential notes are not part of it.
create function public.service_timeline(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare c public.counselling_cases;
begin
  perform public.require_role('supervisor', 'counsellor');
  select * into c from public.counselling_cases where id = (p ->> 'case_id')::uuid and centre_code = public.my_centre();
  if c.id is null then return null; end if;
  return jsonb_build_object('ref', c.ref, 'member_name', c.member_name, 'member_ref', c.member_ref, 'worker_ref', c.worker_ref, 'status', c.status,
    'items', (select coalesce(jsonb_agg(to_jsonb(x) order by x.at, x.kind), '[]') from (
      select e.at, 'event' as kind, e.action as code, null::text as title, e.by_name as by_name from public.case_events e where e.case_id = c.id
      union all
      select a.starts_at, 'session', a.status, a.venue, a.mentor from public.appointments a where a.case_id = c.id
      union all
      select coalesce(m.achieved_on, m.follow_up, m.planned_on)::timestamp at time zone 'Asia/Kolkata', 'action', m.status, m.title, m.responsible from public.milestones m where m.case_id = c.id
      union all
      select r.created_at, 'referral', r.status, r.programme || ' · ' || r.institution, r.verified_by from public.case_referrals r where r.case_id = c.id) x));
end $$;

-- What needs a supervisor's or district officer's attention.
create function public.counselling_monitor(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare v_centres text[];
begin
  perform public.require_role('supervisor', 'district');
  select array_agg(code) into v_centres from public.centres where case when public.my_role() = 'district' then district = public.my_district() else code = public.my_centre() end;
  return jsonb_build_object(
    'cases', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'ref', c.ref, 'member_ref', c.member_ref, 'worker_ref', c.worker_ref, 'centre', c.centre_code, 'status', c.status,
        'member_name', case when public.my_role() = 'supervisor' then c.member_name end, 'counsellor', c.counsellor_name) order by c.ref desc), '[]')
      from public.counselling_cases c where c.centre_code = any (v_centres)),
    'overdue', (select coalesce(jsonb_agg(jsonb_build_object('case_id', c.id, 'ref', c.ref, 'centre', c.centre_code, 'title', m.title, 'due', coalesce(m.follow_up, m.planned_on), 'status', m.status, 'responsible', m.responsible) order by coalesce(m.follow_up, m.planned_on)), '[]')
      from public.milestones m join public.counselling_cases c on c.id = m.case_id
      where c.status = 'open' and c.centre_code = any (v_centres) and (m.status = 'missed' or (m.status = 'planned' and m.planned_on < current_date))),
    'unresolved', (select coalesce(jsonb_agg(jsonb_build_object('case_id', c.id, 'ref', c.ref, 'centre', c.centre_code, 'title', r.programme || ' · ' || r.institution, 'kind', r.kind, 'status', r.status, 'validation', r.validation, 'due', r.deadline, 'late', r.deadline < current_date) order by r.deadline nulls last), '[]')
      from public.case_referrals r join public.counselling_cases c on c.id = r.case_id
      where c.status = 'open' and c.centre_code = any (v_centres) and r.validation <> 'validated' and r.status not in ('not_admitted', 'withdrawn')),
    'closures', (select coalesce(jsonb_agg(jsonb_build_object('case_id', c.id, 'ref', c.ref, 'centre', c.centre_code, 'counsellor', c.counsellor_name) order by c.ref), '[]')
      from public.counselling_cases c where c.status = 'open' and c.centre_code = any (v_centres)
        and not exists (select 1 from public.milestones m where m.case_id = c.id and m.status <> 'achieved')));
end $$;

-- Scholarship and residential support: applied, sanctioned and received are counted apart.
create function public.scholarship_breakdown(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare s jsonb := public.report_scope(p);
begin
  return (select jsonb_build_object('referred', count(*), 'applied', count(*) filter (where r.applied_on is not null or r.status in ('applied', 'sanctioned', 'received')),
      'sanctioned', count(*) filter (where r.status in ('sanctioned', 'received')), 'received', count(*) filter (where r.status = 'received'),
      'validated', count(*) filter (where r.status = 'received' and r.validation = 'validated'))
    from public.case_referrals r join public.counselling_cases c on c.id = r.case_id
    where r.kind in ('scholarship', 'residential') and c.centre_code in (select jsonb_array_elements_text(s -> 'centres'))
      and (r.created_at at time zone 'Asia/Kolkata')::date between (s ->> 'from')::date and (s ->> 'to')::date);
end $$;

-- Interests assessed counts an assessment whether or not the plan has been written yet.
create or replace function public.measure_rows_counselling(p_metric text, p_centres text[], p_from date, p_to date)
  returns table (ref text, centre text, status text, counted boolean)
  language sql stable security definer set search_path = '' as $$
  select c.ref, c.centre_code, c.status,
      case p_metric
        when 'dependents_counselled' then exists (select 1 from public.appointments a where a.case_id = c.id and a.status = 'attended')
        when 'interest_assessed' then c.interests is not null or c.pathway_options is not null
        else c.planned_at is not null end
    from public.counselling_cases c
    where p_metric in ('cases_with_plan', 'dependents_counselled', 'interest_assessed', 'iecp_prepared')
      and c.centre_code = any (p_centres) and (c.opened_at at time zone 'Asia/Kolkata')::date between p_from and p_to
  union all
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

do $$
declare f text;
begin
  execute 'revoke execute on function public.update_case_referral_stage(jsonb) from public, anon, authenticated';
  foreach f in array array['save_assessment', 'save_education_plan', 'record_session', 'reschedule_appointment', 'update_case_referral', 'submit_outcome',
      'verify_outcome', 'list_outcomes', 'service_timeline', 'counselling_monitor', 'scholarship_breakdown'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon', f);
    execute format('grant execute on function public.%I(jsonb) to authenticated', f);
  end loop;
end $$;
