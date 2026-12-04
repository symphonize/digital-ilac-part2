-- DEM-05 clarifications: history before a request, approved counsellors and mentors with expertise and availability,
-- a fuller assessment, the Individual Education and Career Plan, referral pathways with continuation, scholarship
-- eligibility and decision, rescheduled milestones that keep their history, planning measures, closure rules kept
-- configurable, and an Aadhaar duplicate check at registration.

-- 1. What the officer may review before raising a request. No concern, advice or notes. -------------
create function public.dependent_history(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare m public.household_members;
begin
  m := public.own_dependent(nullif(p ->> 'member_id', '')::uuid);
  return jsonb_build_object('education', m.education, 'needs', m.needs, 'dob', m.dob, 'relation', m.relation,
    'cases', (select coalesce(jsonb_agg(jsonb_build_object('ref', c.ref, 'status', c.status, 'opened', c.opened_at, 'closed', c.closed_at, 'outcome', c.outcome, 'counsellor', c.counsellor_name,
        'education_stage', c.education_stage,
        'sessions', (select count(*) from public.appointments a where a.case_id = c.id and a.status = 'attended'),
        'referrals', (select coalesce(jsonb_agg(jsonb_build_object('programme', r.programme, 'institution', r.institution, 'status', r.status) order by r.created_at), '[]') from public.case_referrals r where r.case_id = c.id)) order by c.opened_at desc), '[]')
      from public.counselling_cases c where c.member_id = m.id));
end $$;

-- 2. Approved counsellors and mentors ----------------------------------------------------------------
create table public.counselling_mentors (
  id uuid primary key default gen_random_uuid(),
  centre_code text not null references public.centres (code),
  name text not null check (length(name) between 2 and 120),
  kind text not null check (kind in ('counsellor', 'mentor')),
  expertise text[] not null,
  days int[] not null,
  hours text not null default '10:00 to 17:00' check (length(hours) <= 60),
  approved boolean not null default true,
  unique (centre_code, name)
);
alter table public.counselling_mentors enable row level security;
revoke all on public.counselling_mentors from anon, authenticated;
grant select, insert, update on public.counselling_mentors to service_role;
insert into public.counselling_mentors (centre_code, name, kind, expertise, days)
select centre_code, name_en, 'counsellor', array['continuation', 'vocational_technical', 'higher', 'residential', 'competitive_digital', 'scholarship'], array[1, 2, 3, 4, 5, 6]
from public.profiles where role = 'counsellor' and active on conflict do nothing;

create function public.list_mentors(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare v_at timestamp := nullif(p ->> 'starts_at', '')::timestamp; v_path text := nullif(p ->> 'pathway', '');
begin
  perform public.require_role('registration', 'counsellor', 'admin');
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.approved desc, x.matches desc, x.name), '[]') from (
    select y.*, v_path is null or v_path = any (y.expertise) as matches,
      (select count(*) from public.appointments a where a.centre_code = public.my_centre() and a.mentor = y.name and a.status = 'scheduled') as booked,
      v_at is null or extract(isodow from v_at)::int = any (y.days) as on_day
    from (
      select m.name, m.kind, m.expertise, m.days, m.hours, m.approved from public.counselling_mentors m where m.centre_code = public.my_centre()
      union all
      -- A counsellor account not yet listed is offered on working days.
      select x.name_en, 'counsellor', array['continuation', 'vocational_technical', 'higher', 'residential', 'competitive_digital', 'scholarship'], array[1, 2, 3, 4, 5, 6], '10:00 to 17:00', true
      from public.profiles x where x.role = 'counsellor' and x.active and x.centre_code = public.my_centre()
        and not exists (select 1 from public.counselling_mentors m where m.centre_code = x.centre_code and m.name = x.name_en)) y) x);
end $$;

create function public.save_mentor(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_name text := btrim(coalesce(p ->> 'name', '')); v_expertise text[]; v_days int[];
begin
  perform public.require_role('admin');
  select array_agg(x) into v_expertise from jsonb_array_elements_text(coalesce(p -> 'expertise', '[]')) x
    where x in ('continuation', 'vocational_technical', 'higher', 'residential', 'competitive_digital', 'scholarship');
  select array_agg(x::int) into v_days from jsonb_array_elements_text(coalesce(p -> 'days', '[]')) x where x ~ '^[1-7]$';
  if length(v_name) < 2 or v_expertise is null or v_days is null then raise exception 'missing_fields:name,expertise,days'; end if;
  insert into public.counselling_mentors (centre_code, name, kind, expertise, days, hours, approved)
  values (public.my_centre(), v_name, coalesce(nullif(p ->> 'kind', ''), 'mentor'), v_expertise, v_days, coalesce(nullif(btrim(p ->> 'hours'), ''), '10:00 to 17:00'), coalesce(p ->> 'approved' = 'true', false))
  on conflict (centre_code, name) do update set kind = excluded.kind, expertise = excluded.expertise, days = excluded.days, hours = excluded.hours, approved = excluded.approved;
  perform public.note('counselling.mentor_saved', null, jsonb_build_object('reason', v_name));
  return '{}';
end $$;

-- A mentor must be approved, working that day and free in that hour.
create function public.check_mentor(p_name text, p_at timestamptz, p_except uuid default null) returns void
  language plpgsql security definer set search_path = '' as $$
declare m public.counselling_mentors;
begin
  select * into m from public.counselling_mentors where centre_code = public.my_centre() and name = p_name;
  if m.id is null then return; end if;
  if not m.approved then raise exception 'mentor_not_approved'; end if;
  if not extract(isodow from p_at at time zone 'Asia/Kolkata')::int = any (m.days) then raise exception 'mentor_unavailable'; end if;
  if exists (select 1 from public.appointments a where a.centre_code = m.centre_code and a.mentor = p_name and a.status = 'scheduled' and a.id is distinct from p_except
      and a.starts_at > p_at - interval '1 hour' and a.starts_at < p_at + interval '1 hour') then raise exception 'mentor_busy'; end if;
end $$;

alter function public.request_counselling(jsonb) rename to request_counselling_account;
create function public.request_counselling(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_name text := btrim(coalesce(p ->> 'counsellor', '')); v_at timestamptz := (nullif(p ->> 'starts_at', '')::timestamp) at time zone 'Asia/Kolkata';
  v_account text; result jsonb;
begin
  perform public.require_role('registration', 'counsellor');
  if v_at is not null then perform public.check_mentor(v_name, v_at); end if;
  select x.name_en into v_account from public.profiles x where x.role = 'counsellor' and x.active and x.centre_code = public.my_centre() order by (x.name_en = v_name) desc, x.name_en limit 1;
  -- A mentor without a sign-in works with the centre's counsellor, who holds the case.
  result := public.request_counselling_account(p || jsonb_build_object('counsellor',
    case when exists (select 1 from public.counselling_mentors m where m.centre_code = public.my_centre() and m.name = v_name) then v_account else v_name end));
  update public.appointments set mentor = v_name where case_id = (result ->> 'id')::uuid;
  update public.milestones set responsible = v_name, review_on = planned_on where case_id = (result ->> 'id')::uuid;
  return result;
end $$;

-- The registration officer may move or cancel a meeting; attendance stays with the counsellor.
create function public.desk_appointment(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare a public.appointments; v_action text := p ->> 'action'; v_at timestamptz := (nullif(p ->> 'starts_at', '')::timestamp) at time zone 'Asia/Kolkata'; v_reason text := btrim(coalesce(p ->> 'reason', ''));
begin
  perform public.require_role('registration');
  select * into a from public.appointments where id = (p ->> 'appointment_id')::uuid and centre_code = public.my_centre() for update;
  if a.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if a.status <> 'scheduled' then raise exception 'already_decided'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  if v_action = 'reschedule' then
    if v_at is null then raise exception 'missing_fields:starts_at'; end if;
    if v_at < now() then raise exception 'date_past'; end if;
    perform public.check_mentor(a.mentor, v_at, a.id);
    update public.appointments set starts_at = v_at, venue = coalesce(nullif(btrim(p ->> 'venue'), ''), venue) where id = a.id;
  elsif v_action = 'cancel' then
    update public.appointments set status = 'cancelled' where id = a.id;
  else raise exception 'invalid_value';
  end if;
  insert into public.case_events (case_id, action, by_name) select a.case_id, case v_action when 'cancel' then 'appointment_cancelled' else 'appointment_rescheduled' end, x.name_en from public.profiles x where x.id = auth.uid();
  perform public.note('counselling.' || v_action, a.person_id, jsonb_build_object('reason', v_reason));
  return '{}';
end $$;

create or replace function public.list_counselling_requests(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('registration');
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.ref desc), '[]') from (
    select c.id, c.ref, c.member_name, c.member_ref, c.worker_ref, c.counsellor_name, c.status, n.id as appointment_id, n.starts_at as next_session, n.venue, n.mentor,
      (select count(*) from public.appointments a where a.case_id = c.id and a.status = 'attended') as attended,
      (select count(*) from public.appointments a where a.case_id = c.id and a.status = 'missed') as missed
    from public.counselling_cases c
    left join lateral (select * from public.appointments a where a.case_id = c.id and a.status = 'scheduled' order by a.starts_at limit 1) n on true
    where c.centre_code = public.my_centre() limit 100) x);
end $$;

-- 3 and 4. Assessment and the Individual Education and Career Plan ------------------------------------
alter table public.counselling_cases
  add column financial_constraints text check (length(financial_constraints) <= 500),
  add column career_aspirations text check (length(career_aspirations) <= 500),
  add column iecp_pathway text check (iecp_pathway in ('continuation', 'vocational_technical', 'higher', 'residential', 'competitive_digital')),
  add column iecp_institution text check (length(iecp_institution) <= 200),
  add column iecp_course text check (length(iecp_course) <= 200),
  add column iecp_assistance text check (length(iecp_assistance) <= 500),
  add column iecp_responsible text check (length(iecp_responsible) <= 200),
  add column target_date date,
  add column termination_reason text;

alter function public.save_assessment(jsonb) rename to save_assessment_core;
create function public.save_assessment(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.save_assessment_core(p);
begin
  update public.counselling_cases set financial_constraints = coalesce(nullif(btrim(p ->> 'financial_constraints'), ''), financial_constraints),
    career_aspirations = coalesce(nullif(btrim(p ->> 'career_aspirations'), ''), career_aspirations),
    support_needs = coalesce(nullif(btrim(p ->> 'support_needs'), ''), support_needs), challenges = coalesce(nullif(btrim(p ->> 'challenges'), ''), challenges),
    preferred_route = coalesce(nullif(btrim(p ->> 'preferred_route'), ''), preferred_route)
  where id = (p ->> 'case_id')::uuid;
  return result;
end $$;

alter function public.save_education_plan(jsonb) rename to save_education_plan_core;
create function public.save_education_plan(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.save_education_plan_core(p);
begin
  update public.counselling_cases set iecp_pathway = coalesce(nullif(p ->> 'iecp_pathway', ''), iecp_pathway),
    iecp_institution = coalesce(nullif(btrim(p ->> 'iecp_institution'), ''), iecp_institution), iecp_course = coalesce(nullif(btrim(p ->> 'iecp_course'), ''), iecp_course),
    iecp_assistance = coalesce(nullif(btrim(p ->> 'iecp_assistance'), ''), iecp_assistance), iecp_responsible = coalesce(nullif(btrim(p ->> 'iecp_responsible'), ''), iecp_responsible),
    target_date = coalesce(nullif(p ->> 'target_date', '')::date, target_date)
  where id = (p ->> 'case_id')::uuid;
  return result;
end $$;

-- 5 and 6. Referral pathways, continuation, and scholarship eligibility and decision -------------------
alter table public.case_referrals
  add column pathway text check (pathway in ('continuation', 'vocational_technical', 'higher', 'residential', 'competitive_digital')),
  add column details jsonb not null default '{}',
  add column eligibility text not null default 'unchecked' check (eligibility in ('unchecked', 'eligible', 'not_eligible')),
  add column eligibility_note text check (length(eligibility_note) <= 300),
  add column documents_needed text[] not null default '{}',
  add column documents_received text[] not null default '{}',
  add column decision_on date,
  add column decision_note text check (length(decision_note) <= 300);
alter table public.case_referrals drop constraint case_referrals_status_check;
alter table public.case_referrals add constraint case_referrals_status_check
  check (status in ('proposed', 'applied', 'offered', 'admitted', 'continuing', 'not_admitted', 'completed', 'sanctioned', 'received', 'withdrawn'));

alter function public.add_case_referral(jsonb) rename to add_case_referral_checked;
create function public.add_case_referral(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_path text := nullif(p ->> 'pathway', ''); v_kind text := nullif(p ->> 'kind', ''); result jsonb; v_id uuid;
begin
  if v_kind is null then
    v_kind := case v_path when 'vocational_technical' then 'vocational' when 'residential' then 'residential' else 'education' end;
  end if;
  result := public.add_case_referral_checked(p || jsonb_build_object('kind', v_kind));
  select r.id into v_id from public.case_referrals r where r.case_id = (p ->> 'case_id')::uuid and r.programme = btrim(p ->> 'programme') order by r.created_at desc limit 1;
  update public.case_referrals set pathway = v_path,
    details = coalesce((select jsonb_object_agg(key, left(value, 200)) from jsonb_each_text(p) where key like 'x\_%' and btrim(value) <> ''), '{}')
  where id = v_id;
  return result;
end $$;

create or replace function public.update_case_referral_stage(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.case_referrals; v_status text := p ->> 'status'; v_evidence text := nullif(btrim(p ->> 'evidence'), '');
  v_app text := nullif(btrim(p ->> 'application_ref'), ''); v_receipt text := nullif(btrim(p ->> 'receipt_ref'), '');
  v_file text := nullif(p ->> 'evidence_file', ''); money boolean; allowed boolean;
begin
  perform public.require_role('counsellor');
  select * into r from public.case_referrals where id = (p ->> 'referral_id')::uuid;
  perform public.open_case_of(r.case_id);
  money := r.kind = 'scholarship';
  allowed := coalesce((case r.status
    when 'proposed' then v_status in ('applied', 'withdrawn')
    when 'applied' then v_status in ('not_admitted', 'withdrawn') or (money and v_status = 'sanctioned') or (not money and v_status in ('offered', 'admitted'))
    when 'offered' then v_status in ('admitted', 'not_admitted', 'withdrawn')
    when 'admitted' then v_status in ('continuing', 'completed', 'withdrawn')
    when 'continuing' then v_status in ('completed', 'withdrawn')
    when 'sanctioned' then v_status in ('received', 'withdrawn')
    else false end), false);
  if not allowed then raise exception 'wrong_stage'; end if;
  if money and v_status = 'applied' and r.eligibility = 'not_eligible' then raise exception 'not_eligible_scheme'; end if;
  if v_status in ('offered', 'admitted', 'continuing', 'completed', 'sanctioned', 'received') and length(coalesce(v_evidence, '')) < 3 then raise exception 'missing_fields:evidence'; end if;
  if v_status = 'received' and v_receipt is null then raise exception 'missing_fields:receipt_ref'; end if;
  if v_file is not null then
    if v_file !~ '^data:(image/(jpeg|png|webp)|application/pdf);base64,' then raise exception 'invalid_file'; end if;
    if length(v_file) > 900000 then raise exception 'file_too_large'; end if;
  end if;
  update public.case_referrals set status = v_status, evidence = coalesce(v_evidence, evidence), application_ref = coalesce(v_app, application_ref),
    receipt_ref = coalesce(v_receipt, receipt_ref), evidence_file = coalesce(v_file, evidence_file),
    evidence_name = case when v_file is null then evidence_name else left(coalesce(nullif(btrim(p ->> 'evidence_name'), ''), 'proof'), 200) end,
    decision_on = case when money and v_status in ('sanctioned', 'not_admitted') then current_date else decision_on end,
    decision_note = case when money and v_status in ('sanctioned', 'not_admitted') then v_evidence else decision_note end,
    verified_by = null, verified_at = null, verify_note = null, updated_at = now() where id = r.id;
  perform public.case_note(r.case_id, 'referral_' || v_status);
  return '{}';
end $$;

create or replace function public.submit_outcome(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.case_referrals; v_evidence text := nullif(btrim(p ->> 'evidence'), '');
begin
  perform public.require_role('counsellor');
  select * into r from public.case_referrals where id = (p ->> 'referral_id')::uuid for update;
  perform public.open_case_of(r.case_id);
  if r.status not in ('offered', 'admitted', 'continuing', 'completed', 'sanctioned', 'received') or r.validation not in ('none', 'returned') then raise exception 'wrong_stage'; end if;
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

create function public.save_scholarship(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.case_referrals;
begin
  perform public.require_role('counsellor');
  select * into r from public.case_referrals where id = (p ->> 'referral_id')::uuid for update;
  perform public.open_case_of(r.case_id);
  if r.kind <> 'scholarship' or r.validation = 'submitted' then raise exception 'wrong_stage'; end if;
  if (p ->> 'eligibility') not in ('eligible', 'not_eligible') or length(btrim(coalesce(p ->> 'eligibility_note', ''))) < 5 then raise exception 'missing_fields:eligibility,eligibility_note'; end if;
  update public.case_referrals set eligibility = p ->> 'eligibility', eligibility_note = btrim(p ->> 'eligibility_note'),
    documents_needed = coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(p -> 'documents_needed', '[]')) x), '{}'),
    documents_received = coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(p -> 'documents_received', '[]')) x), '{}'),
    application_ref = coalesce(nullif(btrim(p ->> 'application_ref'), ''), application_ref), updated_at = now()
  where id = r.id;
  perform public.case_note(r.case_id, 'eligibility_recorded');
  return '{}';
end $$;

-- 8. Agreed actions: kind, review date, and a missed one rescheduled with its history kept -------------
alter table public.milestones
  add column category text not null default 'other' check (category in ('re_entry', 'continuation', 'course_progress', 'assistance', 'other')),
  add column review_on date,
  add column original_on date,
  add column history jsonb not null default '[]',
  add column mandatory boolean not null default true;

alter function public.add_milestone(jsonb) rename to add_milestone_detail;
create function public.add_milestone(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.add_milestone_detail(p);
begin
  update public.milestones set category = coalesce(nullif(p ->> 'category', ''), 'other'), review_on = coalesce(nullif(p ->> 'review_on', '')::date, planned_on),
    mandatory = coalesce(p ->> 'optional', '') <> 'true'
  where id = (select m.id from public.milestones m where m.case_id = (p ->> 'case_id')::uuid order by m.position desc limit 1);
  return result;
end $$;

create function public.reschedule_milestone(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare m public.milestones; v_on date := nullif(p ->> 'planned_on', '')::date; v_reason text := btrim(coalesce(p ->> 'reason', ''));
begin
  perform public.require_role('counsellor');
  select * into m from public.milestones where id = (p ->> 'milestone_id')::uuid for update;
  perform public.open_case_of(m.case_id);
  if m.status = 'achieved' then raise exception 'already_decided'; end if;
  if v_on is null or v_on < current_date then raise exception 'date_past'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  update public.milestones set original_on = coalesce(original_on, planned_on), planned_on = v_on, follow_up = null, status = 'planned',
    review_on = coalesce(nullif(p ->> 'review_on', '')::date, v_on),
    history = history || jsonb_build_object('from', coalesce(follow_up, planned_on), 'to', v_on, 'was', status, 'reason', v_reason, 'note', note, 'at', now(),
      'by', (select x.name_en from public.profiles x where x.id = auth.uid()))
  where id = m.id;
  perform public.case_note(m.case_id, 'milestone_rescheduled');
  return '{}';
end $$;

-- 9. Planning measures; verified outcomes follow the pathway. One definition serves dashboard and query. --
create or replace function public.measure_rows(p_metric text, p_centres text[], p_from date, p_to date)
  returns table (ref text, centre text, status text, counted boolean)
  language sql stable security definer set search_path = '' as $$
  select * from public.measure_rows_counselling(p_metric, p_centres, p_from, p_to)
  union all
  select c.member_ref, c.centre_code,
      case when bool_or(r.verified_at is not null and r.status in ('admitted', 'continuing', 'completed', 'received')) then 'verified'
           when bool_or(r.status in ('admitted', 'continuing', 'completed', 'received')) then 'unverified'
           when bool_or(r.status in ('applied', 'offered', 'sanctioned')) then 'applied'
           when bool_or(r.status = 'proposed') then 'proposed' else 'not_admitted' end,
      bool_or(r.verified_at is not null and r.status in ('admitted', 'continuing', 'completed', 'received'))
    from public.case_referrals r join public.counselling_cases c on c.id = r.case_id
    where case p_metric
        when 'admissions_verified' then r.kind = 'education' and coalesce(r.pathway, 'higher') = 'higher'
        when 'continuation_verified' then r.pathway = 'continuation'
        when 'vocational_verified' then r.kind in ('vocational', 'apprenticeship')
        when 'scholarships_received' then r.kind = 'scholarship'
        else false end
      and c.centre_code = any (p_centres) and (r.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to
    group by c.member_ref, c.centre_code
  union all
  -- Plans: active while the case is open; completed when it closed with the plan carried through.
  select c.ref, c.centre_code, c.status,
      case p_metric when 'iecp_active' then c.status = 'open' else c.status = 'closed' and c.outcome <> 'discontinued' end
    from public.counselling_cases c
    where p_metric in ('iecp_active', 'plans_completed') and c.planned_at is not null and c.centre_code = any (p_centres) and (c.opened_at at time zone 'Asia/Kolkata')::date between p_from and p_to
  union all
  -- Follow-ups waiting: open agreed actions whose review or due date has come.
  select c.ref || ' / ' || m.position, c.centre_code, m.status, m.status = 'missed' or least(coalesce(m.review_on, m.planned_on), coalesce(m.follow_up, m.planned_on)) <= current_date
    from public.milestones m join public.counselling_cases c on c.id = m.case_id
    where p_metric = 'followups_pending' and c.status = 'open' and m.status <> 'achieved' and c.centre_code = any (p_centres) and m.planned_on between p_from and p_to $$;

create or replace function public.propose_report_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_metrics jsonb := coalesce(p -> 'metrics', '[]'); v_filters jsonb := coalesce(p -> 'filters', '[]');
begin
  if jsonb_typeof(v_metrics) <> 'array' or jsonb_typeof(v_filters) <> 'array' or jsonb_array_length(v_metrics) = 0
     or exists (select 1 from jsonb_array_elements_text(v_metrics) m where m not in ('dependents_counselled', 'appointments_completed', 'interest_assessed', 'iecp_prepared', 'iecp_active', 'plans_completed',
       'followups_pending', 'cases_with_plan', 'referrals_admitted', 'admissions_verified', 'continuation_verified', 'vocational_verified', 'scholarships_received', 'milestones_achieved', 'welfare_closed'))
     or exists (select 1 from jsonb_array_elements_text(v_filters) f where f not in ('period', 'centre')) then
    raise exception 'invalid_value';
  end if;
  perform public.propose_config('report', jsonb_build_object('metrics', v_metrics, 'filters', v_filters, 'required', '[]'::jsonb));
  return '{}';
end $$;

do $$
declare v public.config_versions;
begin
  select * into v from public.config_versions where key = 'report' and status = 'active';
  update public.config_versions set status = 'retired' where id = v.id;
  insert into public.config_versions (key, version, value, status, created_by_name)
  values ('report', (select max(version) + 1 from public.config_versions where key = 'report'),
    jsonb_set(v.value, '{metrics}', '["dependents_counselled", "appointments_completed", "interest_assessed", "iecp_prepared", "iecp_active", "plans_completed", "milestones_achieved", "followups_pending", "admissions_verified", "continuation_verified", "vocational_verified", "scholarships_received", "welfare_closed"]'),
    'active', 'Planning and follow-up measures');
end $$;

-- 10. Closure ---------------------------------------------------------------------------------------
alter table public.config_versions drop constraint config_versions_key_check;
alter table public.config_versions add constraint config_versions_key_check check (key in ('intake', 'field', 'referral', 'trip', 'milestone', 'report', 'readiness', 'closure'));
insert into public.config_versions (key, version, value, status, created_by_name) values ('closure', 1, '{"roles": ["counsellor"], "required": []}', 'active', 'Initial setting');

create function public.closure_summary(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare c public.counselling_cases;
begin
  perform public.require_role('counsellor', 'supervisor');
  select * into c from public.counselling_cases where id = (p ->> 'case_id')::uuid and centre_code = public.my_centre();
  if c.id is null then return null; end if;
  return jsonb_build_object(
    'referrals', (select coalesce(jsonb_agg(r.programme || ' · ' || r.institution order by r.created_at), '[]') from public.case_referrals r where r.case_id = c.id and r.status in ('proposed', 'applied', 'offered', 'sanctioned')),
    'milestones', (select coalesce(jsonb_agg(m.title || case when m.mandatory then '' else ' (optional)' end order by m.position), '[]') from public.milestones m where m.case_id = c.id and m.status <> 'achieved'),
    'mandatory', (select count(*) from public.milestones m where m.case_id = c.id and m.status <> 'achieved' and m.mandatory),
    'unverified', (select coalesce(jsonb_agg(r.programme || ' · ' || r.institution order by r.created_at), '[]') from public.case_referrals r where r.case_id = c.id and r.status in ('offered', 'admitted', 'continuing', 'completed', 'sanctioned', 'received') and r.validation in ('none', 'submitted', 'returned')),
    'awaiting', (select count(*) from public.case_referrals r where r.case_id = c.id and r.validation = 'submitted'),
    'followups', (select coalesce(jsonb_agg(x.what), '[]') from (
      select 'session:' || to_char(a.follow_up_on, 'DD-MM-YYYY') as what from public.appointments a where a.case_id = c.id and a.follow_up_on <= current_date
      union all select 'review:' || to_char(c.review_due, 'DD-MM-YYYY') where c.review_due <= current_date) x));
end $$;

-- Who may close is a setting (the counsellor to start with), so it can change without a code change.
create function public.may_close() returns boolean
  language sql stable security definer set search_path = '' as $$
  select coalesce((select value -> 'roles' ? public.my_role()::text from public.config_versions where key = 'closure' and status = 'active'), false) $$;

create or replace function public.close_case(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.counselling_cases; v_outcome text := coalesce(p ->> 'outcome', ''); v_note text := btrim(coalesce(p ->> 'note', '')); v_summary jsonb;
begin
  if not public.may_close() then raise exception using errcode = '42501', message = 'not_permitted'; end if;
  select * into c from public.counselling_cases where id = (p ->> 'case_id')::uuid and centre_code = public.my_centre() for update;
  if c.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if c.status <> 'open' then raise exception 'case_closed'; end if;
  if v_outcome = '' then raise exception 'invalid_value'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  v_summary := public.closure_summary(jsonb_build_object('case_id', c.id));
  if v_outcome = 'discontinued' then
    -- Terminating leaves open items as they are, but never over a decision the supervisor still has to take.
    if (v_summary ->> 'awaiting')::int > 0 then raise exception 'awaiting_validation'; end if;
  else
    if c.planned_at is null then raise exception 'plan_needed'; end if;
    if (v_summary ->> 'mandatory')::int > 0 then raise exception 'mandatory_open'; end if;
    if jsonb_array_length(v_summary -> 'unverified') > 0 then raise exception 'outcomes_unverified'; end if;
  end if;
  update public.counselling_cases set status = 'closed', outcome = v_outcome, outcome_note = v_note, closed_at = now(),
    termination_reason = case when v_outcome = 'discontinued' then v_note end where id = c.id;
  perform public.case_note(c.id, 'closed');
  return '{}';
end $$;

-- Open cases for whoever the setting allows to close them, without any counselling content.
create function public.closable_cases(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('counsellor', 'supervisor');
  if not public.may_close() then return '[]'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'ref', c.ref, 'member_ref', c.member_ref, 'planned_at', c.planned_at) order by c.ref), '[]')
    from public.counselling_cases c where c.status = 'open' and c.centre_code = public.my_centre());
end $$;

create function public.propose_closure_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_roles jsonb := coalesce(p -> 'roles', '[]');
begin
  if jsonb_typeof(v_roles) <> 'array' or jsonb_array_length(v_roles) = 0
     or exists (select 1 from jsonb_array_elements_text(v_roles) r where r not in ('counsellor', 'supervisor')) then
    raise exception 'invalid_value';
  end if;
  perform public.propose_config('closure', jsonb_build_object('roles', v_roles, 'required', '[]'::jsonb));
  return '{}';
end $$;

create or replace function public.la09_record(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare c public.counselling_cases;
begin
  perform public.require_role('counsellor', 'supervisor');
  select * into c from public.counselling_cases where id = (p ->> 'id')::uuid and centre_code = public.my_centre();
  if c.id is null then return null; end if;
  return (to_jsonb(c) - 'assessment' - 'challenges' - 'risk' - 'financial_constraints') || jsonb_build_object(
    'centre', (select x.name_en from public.centres x where x.code = c.centre_code),
    'member', (select jsonb_build_object('relation', m.relation, 'dob', m.dob, 'education', m.education) from public.household_members m where m.id = c.member_id),
    'worker_name', (select x.name_en from public.persons x where x.id = c.person_id),
    'sessions', (select coalesce(jsonb_agg(jsonb_build_object('starts_at', a.starts_at, 'mode', a.mode, 'mentor', a.mentor, 'status', a.status) order by a.starts_at), '[]') from public.appointments a where a.case_id = c.id),
    'referrals', (select coalesce(jsonb_agg(to_jsonb(r) - 'evidence_file' order by r.created_at), '[]') from public.case_referrals r where r.case_id = c.id),
    'actions', (select coalesce(jsonb_agg(to_jsonb(m) - 'history' order by m.position), '[]') from public.milestones m where m.case_id = c.id));
end $$;

-- Aadhaar duplicate check at registration. Only masked values leave; another centre shows its name only. --
alter table public.duplicate_cases add column officer_reason text check (length(officer_reason) <= 300);
create table public.duplicate_reports (
  id bigint generated always as identity primary key,
  centre_code text not null references public.centres (code),
  person_id uuid not null references public.persons (id),
  reason text not null check (length(reason) between 5 and 300),
  by_name text, at timestamptz not null default now()
);
alter table public.duplicate_reports enable row level security;
revoke all on public.duplicate_reports from anon, authenticated;
grant select, insert on public.duplicate_reports to service_role;

create function public.aadhaar_holder(p_mark text) returns uuid
  language sql stable security definer set search_path = '' as $$
  select x.person_id from (
    select a.person_id, 1 as rank, a.created_at as at from public.bocw_applications a where a.aadhaar_mark = p_mark and a.status in ('pending', 'approved', 'returned')
    union all select s.person_id, 2, s.at from public.bocw_aadhaar s where s.mark = p_mark) x
  order by x.rank, x.at desc limit 1 $$;

create function public.check_duplicate(p jsonb) returns jsonb
  language plpgsql volatile security definer set search_path = 'public', 'extensions' as $$
declare v text := regexp_replace(coalesce(p ->> 'aadhaar', ''), '\s', '', 'g'); v_mark text; v_person uuid; x persons; a bocw_applications;
  v_name text := lower(btrim(coalesce(p ->> 'name', ''))); v_mobile text := btrim(coalesce(p ->> 'phone', '')); v_dob date := nullif(p ->> 'dob', '')::date;
  v_found jsonb; v_result text; v_rejected jsonb;
begin
  perform require_role('registration', 'alo');
  if v !~ '^[0-9]{12}$' then raise exception 'invalid_aadhaar'; end if;
  v_mark := bocw_mark(v);
  v_person := aadhaar_holder(v_mark);
  if v_person is not null then
    select * into x from persons where id = v_person;
    if x.centre_code <> my_centre() then
      v_result := 'other_centre';
      v_found := jsonb_build_object('centre', (select name_en from centres where code = x.centre_code));
    else
      v_result := 'registered';
      select * into a from bocw_applications where person_id = x.id and status <> 'deleted' order by created_at desc limit 1;
      v_found := jsonb_build_object('person_id', x.id, 'ref', x.ref, 'name', x.name_en, 'status', x.status, 'aadhaar', 'XXXXXXXX' || right(v, 4), 'mobile', 'XXXXXX' || right(x.mobile, 4), 'dob', x.dob,
        'place', coalesce(nullif(concat_ws(', ', a.form ->> 'village', a.form ->> 'mandal'), ''), x.address), 'application_id', a.id, 'application_no', a.worker_no, 'application_status', a.status,
        'reg_no', x.bocw_number, 'valid_until', x.bocw_valid_until, 'remarks', a.remarks,
        'photo', (select content from bocw_files f where f.application_id = a.id and f.kind = 'photo'));
    end if;
  else
    select coalesce(jsonb_agg(y.row order by y.score desc), '[]') into v_found from (
      select jsonb_build_object('person_id', o.id, 'ref', o.ref, 'name', o.name_en, 'dob', o.dob, 'mobile', 'XXXXXX' || right(o.mobile, 4), 'place', o.address,
          'same_mobile', o.mobile = v_mobile, 'same_dob', o.dob = v_dob, 'name_match', case when lower(o.name_en) = v_name then 'same' when similarity(lower(o.name_en), v_name) >= 0.35 then 'similar' else 'different' end) as row,
        (o.mobile = v_mobile)::int * 2 + coalesce((o.dob = v_dob)::int, 0) + similarity(lower(o.name_en), v_name) as score
      from persons o where o.centre_code = my_centre() and o.status <> 'linked' and v_name <> ''
        and (o.mobile = v_mobile or (o.dob = v_dob and similarity(lower(o.name_en), v_name) >= 0.35) or similarity(lower(o.name_en), v_name) >= 0.7)
      order by 2 desc limit 3) y;
    v_result := case when jsonb_array_length(v_found) > 0 then 'possible' else 'none' end;
    select jsonb_build_object('application_no', b.worker_no, 'remarks', b.remarks) into v_rejected from bocw_applications b
      where b.aadhaar_mark = v_mark and b.status = 'rejected' and b.centre_code = my_centre() order by b.created_at desc limit 1;
  end if;
  perform note('duplicate.checked', null, jsonb_build_object('reason', 'Aadhaar ending ' || right(v, 4) || ': ' || v_result));
  return jsonb_build_object('result', v_result, 'found', v_found, 'rejected', v_rejected);
end $$;

alter function public.submit_bocw(jsonb) rename to submit_bocw_unchecked;
create function public.submit_bocw(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v text := regexp_replace(coalesce(p ->> 'aadhaar', ''), '\s', '', 'g'); v_holder uuid; v_out jsonb; v_reason text := nullif(btrim(p ->> 'duplicate_reason'), '');
begin
  perform public.require_role('registration', 'alo');
  if coalesce(p ->> 'id', '') = '' and v ~ '^[0-9]{12}$' then
    v_holder := public.aadhaar_holder(public.bocw_mark(v));
    if v_holder is not null and v_holder::text is distinct from nullif(p ->> 'person_id', '') then raise exception 'aadhaar_registered'; end if;
  end if;
  v_out := public.submit_bocw_unchecked(p - 'duplicate_reason');
  if v_reason is not null then
    update public.duplicate_cases set officer_reason = left(v_reason, 300) where person_id = (select a.person_id from public.bocw_applications a where a.id = (v_out ->> 'id')::uuid);
  end if;
  return v_out;
end $$;

create function public.report_wrong_match(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare x public.persons;
begin
  perform public.require_role('registration', 'alo');
  x := public.editable_person((p ->> 'person_id')::uuid);
  insert into public.duplicate_reports (centre_code, person_id, reason, by_name) select x.centre_code, x.id, btrim(p ->> 'reason'), y.name_en from public.profiles y where y.id = auth.uid();
  perform public.note('duplicate.wrong_match', x.id, jsonb_build_object('reason', p ->> 'reason'));
  return '{}';
end $$;

create function public.list_duplicate_notes(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('supervisor', 'registration', 'alo');
  return jsonb_build_object(
    'reports', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'ref', x.ref, 'name', x.name_en, 'reason', r.reason, 'by_name', r.by_name, 'at', r.at) order by r.at desc), '[]')
      from public.duplicate_reports r join public.persons x on x.id = r.person_id where r.centre_code = public.my_centre()),
    'reasons', (select coalesce(jsonb_object_agg(d.id::text, d.officer_reason), '{}') from public.duplicate_cases d join public.persons x on x.id = d.person_id
      where d.officer_reason is not null and x.centre_code = public.my_centre()));
end $$;

do $$
declare f text;
begin
  foreach f in array array['request_counselling_account', 'save_assessment_core', 'save_education_plan_core', 'add_case_referral_checked', 'add_milestone_detail', 'submit_bocw_unchecked'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon, authenticated', f);
  end loop;
  execute 'revoke execute on function public.check_mentor(text, timestamptz, uuid), public.aadhaar_holder(text), public.may_close() from public, anon, authenticated';
  foreach f in array array['dependent_history', 'list_mentors', 'save_mentor', 'request_counselling', 'desk_appointment', 'list_counselling_requests', 'save_assessment', 'save_education_plan',
      'add_case_referral', 'submit_outcome', 'save_scholarship', 'add_milestone', 'reschedule_milestone', 'closure_summary', 'close_case', 'closable_cases', 'propose_closure_config', 'la09_record',
      'check_duplicate', 'submit_bocw', 'report_wrong_match', 'list_duplicate_notes'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon', f);
    execute format('grant execute on function public.%I(jsonb) to authenticated', f);
  end loop;
end $$;
