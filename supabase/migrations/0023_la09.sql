-- Form LA-09, Education and Career Action Plan and Follow Up Record (RFP Annexure F): a centre officer raises the
-- request and assigns a counsellor; agreed actions carry a responsible person, due date, acknowledgement, outcome,
-- evidence and next action; application, offer, admission, scholarship sanction and receipt stay separate; and the
-- Centre supervisor validates recorded outcomes. Only a validated admission is reported as a verified admission.

alter table public.counselling_cases
  add column guardian_name text check (length(guardian_name) <= 120),
  add column guardian_relation text check (length(guardian_relation) <= 80),
  add column guardian_ack_by text check (length(guardian_ack_by) <= 120),
  add column guardian_ack_on date,
  add column preferred_route text check (length(preferred_route) <= 200),
  add column support_needs text check (length(support_needs) <= 300),
  add column follow_up_officer text check (length(follow_up_officer) <= 120),
  add column requested_by text;

alter table public.milestones
  add column institution text check (length(institution) <= 200),
  add column responsible text check (length(responsible) <= 120),
  add column acknowledged_by text check (length(acknowledged_by) <= 120),
  add column evidence text check (length(evidence) <= 300),
  add column next_action text check (length(next_action) <= 300);

alter table public.case_referrals
  add column scheme text check (length(scheme) <= 150),
  add column institution_verified_on date,
  add column deadline date,
  add column application_ref text check (length(application_ref) <= 80),
  add column receipt_ref text check (length(receipt_ref) <= 80),
  add column evidence_file text check (length(evidence_file) <= 900000),
  add column evidence_name text,
  add column verified_by text,
  add column verified_at timestamptz,
  add column verify_note text check (length(verify_note) <= 300);
alter table public.case_referrals drop constraint case_referrals_status_check;
alter table public.case_referrals add constraint case_referrals_status_check
  check (status in ('proposed', 'applied', 'offered', 'admitted', 'not_admitted', 'completed', 'sanctioned', 'received', 'withdrawn'));

-- 1. The request, raised at the centre -----------------------------------------------------------
do $$
declare def text; changed text;
begin
  select pg_get_functiondef(p.oid) into def from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'list_dependents';
  changed := replace(def, 'require_role(''counsellor'')', 'require_role(''counsellor'', ''registration'')');
  if changed is null or changed = def then raise exception 'role check not found in list_dependents'; end if;
  execute changed;
end $$;

create function public.list_counsellors(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('registration', 'counsellor');
  return (select coalesce(jsonb_agg(x.name_en order by x.name_en), '[]') from public.profiles x where x.role = 'counsellor' and x.centre_code = public.my_centre() and x.active);
end $$;

create function public.request_counselling(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare m public.household_members; w public.persons; cfg public.config_versions; c public.counselling_cases; v_me text;
  v_counsellor text := btrim(coalesce(p ->> 'counsellor', '')); v_concern text := btrim(coalesce(p ->> 'concern', ''));
  v_guardian text := nullif(btrim(p ->> 'guardian_name'), ''); v_relation text := nullif(btrim(p ->> 'guardian_relation'), '');
  v_at timestamptz := (nullif(p ->> 'starts_at', '')::timestamp) at time zone 'Asia/Kolkata'; v_venue text := btrim(coalesce(p ->> 'venue', ''));
begin
  perform public.require_role('registration', 'counsellor');
  select * into m from public.household_members where id = nullif(p ->> 'member_id', '')::uuid;
  if m.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  w := public.editable_person(m.person_id);
  if p ->> 'consent' is distinct from 'true' then raise exception 'counselling_consent'; end if;
  if length(v_concern) < 5 or v_venue = '' or v_at is null then raise exception 'missing_fields:concern,starts_at,venue'; end if;
  if v_at < now() then raise exception 'date_past'; end if;
  if not exists (select 1 from public.profiles where role = 'counsellor' and centre_code = w.centre_code and active and name_en = v_counsellor) then raise exception 'missing_fields:counsellor'; end if;
  -- A child needs a guardian who agrees.
  if m.dob > current_date - interval '18 years' and (v_guardian is null or v_relation is null) then raise exception 'missing_fields:guardian_name,guardian_relation'; end if;
  if exists (select 1 from public.counselling_cases where member_id = m.id and status = 'open') then raise exception 'case_open'; end if;
  select name_en into v_me from public.profiles where id = auth.uid();
  select * into cfg from public.config_versions where key = 'milestone' and status = 'active';
  insert into public.counselling_cases (centre_code, member_id, person_id, member_ref, member_name, worker_ref, concern, template_version, counsellor_name, guardian_name, guardian_relation, requested_by)
  values (w.centre_code, m.id, w.id, m.ref, m.name, w.ref, v_concern, cfg.version, v_counsellor, v_guardian, v_relation, v_me)
  returning * into c;
  insert into public.milestones (case_id, position, title, planned_on, responsible)
  select c.id, n, s, current_date + (n * (cfg.value ->> 'every_days')::int)::int, v_counsellor
  from jsonb_array_elements_text(cfg.value -> 'steps') with ordinality x(s, n);
  insert into public.appointments (centre_code, person_id, case_id, kind, starts_at, venue, mode, mentor)
  values (c.centre_code, c.person_id, c.id, 'counselling', v_at, v_venue, coalesce(nullif(p ->> 'mode', ''), 'individual'), v_counsellor);
  perform public.case_note(c.id, 'requested');
  return jsonb_build_object('id', c.id, 'ref', c.ref);
end $$;

-- What the centre officer may follow: who is assigned and when they meet. Nothing from the counselling itself.
create function public.list_counselling_requests(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('registration');
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.ref desc), '[]') from (
    select c.id, c.ref, c.member_name, c.member_ref, c.worker_ref, c.counsellor_name, c.status,
      (select min(a.starts_at) from public.appointments a where a.case_id = c.id and a.status = 'scheduled') as next_session
    from public.counselling_cases c where c.centre_code = public.my_centre() limit 100) x);
end $$;

-- 2. Background and plan -------------------------------------------------------------------------
alter function public.save_case_intake(jsonb) rename to save_case_intake_core;
create function public.save_case_intake(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.save_case_intake_core(p);
begin
  update public.counselling_cases set preferred_route = coalesce(nullif(btrim(p ->> 'preferred_route'), ''), preferred_route),
    support_needs = coalesce(nullif(btrim(p ->> 'support_needs'), ''), support_needs),
    guardian_name = coalesce(nullif(btrim(p ->> 'guardian_name'), ''), guardian_name),
    guardian_relation = coalesce(nullif(btrim(p ->> 'guardian_relation'), ''), guardian_relation)
  where id = (p ->> 'case_id')::uuid;
  return result;
end $$;

alter function public.save_case_plan(jsonb) rename to save_case_plan_review;
create function public.save_case_plan(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.save_case_plan_review(p); v_on date := nullif(p ->> 'guardian_ack_on', '')::date;
begin
  if v_on > current_date then raise exception 'invalid_value'; end if;
  update public.counselling_cases set follow_up_officer = coalesce(nullif(btrim(p ->> 'follow_up_officer'), ''), follow_up_officer),
    guardian_ack_by = coalesce(nullif(btrim(p ->> 'guardian_ack_by'), ''), guardian_ack_by), guardian_ack_on = coalesce(v_on, guardian_ack_on)
  where id = (p ->> 'case_id')::uuid;
  return result;
end $$;

-- 3. Agreed actions ------------------------------------------------------------------------------
alter function public.add_milestone(jsonb) rename to add_milestone_core;
create function public.add_milestone(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.add_milestone_core(p);
begin
  update public.milestones set institution = nullif(btrim(p ->> 'institution'), ''), responsible = nullif(btrim(p ->> 'responsible'), ''),
    acknowledged_by = nullif(btrim(p ->> 'acknowledged_by'), '')
  where id = (select m.id from public.milestones m where m.case_id = (p ->> 'case_id')::uuid order by m.position desc limit 1);
  return result;
end $$;

alter function public.record_milestone(jsonb) rename to record_milestone_core;
create function public.record_milestone(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.record_milestone_core(p);
begin
  update public.milestones set evidence = coalesce(nullif(btrim(p ->> 'evidence'), ''), evidence), next_action = nullif(btrim(p ->> 'next_action'), '')
  where id = (p ->> 'milestone_id')::uuid;
  return result;
end $$;

-- 4. Referrals: each stage separate, with proof --------------------------------------------------
alter function public.add_case_referral(jsonb) rename to add_case_referral_core;
create function public.add_case_referral(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
  -- A child is never referred to a work placement.
  if p ->> 'kind' = 'apprenticeship' and exists (select 1 from public.counselling_cases c join public.household_members m on m.id = c.member_id
      where c.id = (p ->> 'case_id')::uuid and m.dob > current_date - interval '18 years') then raise exception 'minor_placement'; end if;
  result := public.add_case_referral_core(p);
  update public.case_referrals set scheme = nullif(btrim(p ->> 'scheme'), ''), institution_verified_on = nullif(p ->> 'institution_verified_on', '')::date,
    deadline = nullif(p ->> 'deadline', '')::date
  where id = (select r.id from public.case_referrals r where r.case_id = (p ->> 'case_id')::uuid and r.programme = btrim(p ->> 'programme')
    and r.scheme is null and r.deadline is null order by r.created_at desc limit 1);
  return result;
end $$;

create or replace function public.update_case_referral(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.case_referrals; v_status text := p ->> 'status'; v_evidence text := nullif(btrim(p ->> 'evidence'), '');
  v_app text := nullif(btrim(p ->> 'application_ref'), ''); v_receipt text := nullif(btrim(p ->> 'receipt_ref'), '');
  v_file text := nullif(p ->> 'evidence_file', ''); money boolean; allowed boolean;
begin
  perform public.require_role('counsellor');
  select * into r from public.case_referrals where id = (p ->> 'referral_id')::uuid;
  perform public.open_case_of(r.case_id);
  money := r.kind in ('scholarship', 'residential');
  allowed := coalesce((case r.status
    when 'proposed' then v_status in ('applied', 'withdrawn')
    when 'applied' then v_status in ('not_admitted', 'withdrawn') or (money and v_status = 'sanctioned') or (not money and v_status in ('offered', 'admitted'))
    when 'offered' then v_status in ('admitted', 'not_admitted', 'withdrawn')
    when 'admitted' then v_status in ('completed', 'withdrawn')
    when 'sanctioned' then v_status in ('received', 'withdrawn')
    else false end), false);
  if not allowed then raise exception 'wrong_stage'; end if;
  if v_status in ('offered', 'admitted', 'completed', 'sanctioned', 'received') and length(coalesce(v_evidence, '')) < 3 then raise exception 'missing_fields:evidence'; end if;
  if v_status = 'received' and v_receipt is null then raise exception 'missing_fields:receipt_ref'; end if;
  if v_file is not null then
    if v_file !~ '^data:(image/(jpeg|png|webp)|application/pdf);base64,' then raise exception 'invalid_file'; end if;
    if length(v_file) > 900000 then raise exception 'file_too_large'; end if;
  end if;
  -- A new stage needs validating again.
  update public.case_referrals set status = v_status, evidence = coalesce(v_evidence, evidence), application_ref = coalesce(v_app, application_ref),
    receipt_ref = coalesce(v_receipt, receipt_ref), evidence_file = coalesce(v_file, evidence_file),
    evidence_name = case when v_file is null then evidence_name else left(coalesce(nullif(btrim(p ->> 'evidence_name'), ''), 'proof'), 200) end,
    verified_by = null, verified_at = null, verify_note = null, updated_at = now() where id = r.id;
  perform public.case_note(r.case_id, 'referral_' || v_status);
  return '{}';
end $$;

-- 5. The Centre supervisor validates outcomes ----------------------------------------------------
create function public.list_outcomes(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('supervisor', 'district');
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.verified_at nulls first, x.updated_at), '[]') from (
    select r.id, c.ref as case_ref, c.id as case_id, c.member_ref, c.worker_ref, c.centre_code as centre, r.kind, r.institution, r.programme, r.scheme, r.status,
      r.application_ref, r.receipt_ref, r.evidence, r.evidence_file is not null as has_file, r.verified_by, r.verified_at, r.updated_at
    from public.case_referrals r join public.counselling_cases c on c.id = r.case_id
    where r.status in ('offered', 'admitted', 'completed', 'sanctioned', 'received') and c.centre_code in (select code from public.centres
      where case when public.my_role() = 'district' then district = public.my_district() else code = public.my_centre() end)) x);
end $$;

create function public.verify_outcome(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.case_referrals; v_note text := btrim(coalesce(p ->> 'note', ''));
begin
  perform public.require_role('supervisor');
  select y.* into r from public.case_referrals y join public.counselling_cases c on c.id = y.case_id
    where y.id = (p ->> 'referral_id')::uuid and c.centre_code = public.my_centre() for update of y;
  if r.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if r.status not in ('offered', 'admitted', 'completed', 'sanctioned', 'received') or r.verified_at is not null then raise exception 'wrong_stage'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  update public.case_referrals set verified_by = (select name_en from public.profiles where id = auth.uid()), verified_at = now(), verify_note = v_note where id = r.id;
  perform public.case_note(r.case_id, 'outcome_verified');
  return '{}';
end $$;

create function public.get_outcome_file(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare r public.case_referrals;
begin
  perform public.require_role('supervisor', 'counsellor');
  select y.* into r from public.case_referrals y join public.counselling_cases c on c.id = y.case_id where y.id = (p ->> 'referral_id')::uuid and c.centre_code = public.my_centre();
  if r.evidence_file is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return jsonb_build_object('content', r.evidence_file, 'mime', substring(r.evidence_file from '^data:([a-z/+.-]+);'), 'file_name', r.evidence_name);
end $$;

-- The printable record. Confidential notes, assessment and challenges are not part of it.
create function public.la09_record(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare c public.counselling_cases;
begin
  perform public.require_role('counsellor', 'supervisor');
  select * into c from public.counselling_cases where id = (p ->> 'id')::uuid and centre_code = public.my_centre();
  if c.id is null then return null; end if;
  return (to_jsonb(c) - 'assessment' - 'challenges' - 'risk') || jsonb_build_object(
    'centre', (select x.name_en from public.centres x where x.code = c.centre_code),
    'member', (select jsonb_build_object('relation', m.relation, 'dob', m.dob, 'education', m.education) from public.household_members m where m.id = c.member_id),
    'worker_name', (select x.name_en from public.persons x where x.id = c.person_id),
    'sessions', (select coalesce(jsonb_agg(jsonb_build_object('starts_at', a.starts_at, 'mode', a.mode, 'mentor', a.mentor, 'status', a.status) order by a.starts_at), '[]') from public.appointments a where a.case_id = c.id),
    'referrals', (select coalesce(jsonb_agg(to_jsonb(r) - 'evidence_file' order by r.created_at), '[]') from public.case_referrals r where r.case_id = c.id),
    'actions', (select coalesce(jsonb_agg(to_jsonb(m) order by m.position), '[]') from public.milestones m where m.case_id = c.id));
end $$;

create function public.case_referral_json(p_id uuid) returns jsonb
  language sql stable set search_path = '' as $$
  select to_jsonb(r) - 'evidence_file' || jsonb_build_object('has_file', r.evidence_file is not null) from public.case_referrals r where r.id = p_id $$;

-- The counsellor's case list: proof files are fetched separately.
create or replace function public.list_cases(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(c) || jsonb_build_object(
    'member_dob', (select h.dob from public.household_members h where h.id = c.member_id),
    'notes', (select coalesce(jsonb_agg(to_jsonb(n) order by n.id desc), '[]') from public.counselling_notes n where n.case_id = c.id),
    'referrals', (select coalesce(jsonb_agg(public.case_referral_json(r.id) order by r.created_at), '[]') from public.case_referrals r where r.case_id = c.id),
    'milestones', (select coalesce(jsonb_agg(to_jsonb(m) order by m.position), '[]') from public.milestones m where m.case_id = c.id),
    'appointments', (select coalesce(jsonb_agg(to_jsonb(a) order by a.starts_at), '[]') from public.appointments a where a.case_id = c.id),
    'events', (select coalesce(jsonb_agg(to_jsonb(e) order by e.id), '[]') from public.case_events e where e.case_id = c.id)
  ) order by c.status desc, c.ref desc), '[]') from public.counselling_cases c $$;

-- 6. Reporting: only validated outcomes count as admissions or scholarship receipts ----------------
alter function public.measure_rows(text, text[], date, date) rename to measure_rows_counselling;
create function public.measure_rows(p_metric text, p_centres text[], p_from date, p_to date)
  returns table (ref text, centre text, status text, counted boolean)
  language sql stable security definer set search_path = '' as $$
  select * from public.measure_rows_counselling(p_metric, p_centres, p_from, p_to)
  union all
  -- One line for each dependent referred, however many referrals they have.
  select c.member_ref, c.centre_code,
      case when bool_or(r.verified_at is not null and r.status in ('admitted', 'completed', 'received')) then 'verified'
           when bool_or(r.status in ('admitted', 'completed', 'received')) then 'unverified'
           when bool_or(r.status in ('applied', 'offered', 'sanctioned')) then 'applied'
           when bool_or(r.status = 'proposed') then 'proposed' else 'not_admitted' end,
      bool_or(r.verified_at is not null and r.status in ('admitted', 'completed', 'received'))
    from public.case_referrals r join public.counselling_cases c on c.id = r.case_id
    where r.kind = any (case p_metric when 'admissions_verified' then array['education'] when 'vocational_verified' then array['vocational', 'apprenticeship']
        when 'scholarships_received' then array['scholarship', 'residential'] else array[]::text[] end)
      and c.centre_code = any (p_centres) and (r.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to
    group by c.member_ref, c.centre_code $$;

create function public.referral_breakdown(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare s jsonb := public.report_scope(p);
begin
  return (select jsonb_build_object('total', count(*), 'verified', count(*) filter (where status = 'verified'), 'unverified', count(*) filter (where status = 'unverified'),
      'applied', count(*) filter (where status = 'applied'), 'proposed', count(*) filter (where status = 'proposed'), 'not_admitted', count(*) filter (where status = 'not_admitted'))
    from public.measure_rows('admissions_verified', array(select jsonb_array_elements_text(s -> 'centres')), (s ->> 'from')::date, (s ->> 'to')::date));
end $$;

create or replace function public.propose_report_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_metrics jsonb := coalesce(p -> 'metrics', '[]'); v_filters jsonb := coalesce(p -> 'filters', '[]');
begin
  if jsonb_typeof(v_metrics) <> 'array' or jsonb_typeof(v_filters) <> 'array' or jsonb_array_length(v_metrics) = 0
     or exists (select 1 from jsonb_array_elements_text(v_metrics) m where m not in ('dependents_counselled', 'appointments_completed', 'interest_assessed', 'iecp_prepared',
       'cases_with_plan', 'referrals_admitted', 'admissions_verified', 'vocational_verified', 'scholarships_received', 'milestones_achieved', 'welfare_closed'))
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
    jsonb_set(v.value, '{metrics}', '["dependents_counselled", "appointments_completed", "interest_assessed", "iecp_prepared", "admissions_verified", "vocational_verified", "scholarships_received", "milestones_achieved", "welfare_closed"]'),
    'active', 'Verified outcome measures');
end $$;

do $$
declare f text;
begin
  foreach f in array array['save_case_intake_core', 'save_case_plan_review', 'add_milestone_core', 'record_milestone_core', 'add_case_referral_core'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon, authenticated', f);
  end loop;
  execute 'revoke execute on function public.measure_rows(text, text[], date, date), public.measure_rows_counselling(text, text[], date, date) from public, anon, authenticated';
  execute 'revoke execute on function public.case_referral_json(uuid) from public, anon';
  execute 'grant execute on function public.case_referral_json(uuid) to authenticated';
  foreach f in array array['list_counsellors', 'request_counselling', 'list_counselling_requests', 'save_case_intake', 'save_case_plan', 'add_milestone', 'record_milestone',
      'add_case_referral', 'update_case_referral', 'list_outcomes', 'verify_outcome', 'get_outcome_file', 'la09_record', 'referral_breakdown'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon', f);
    execute format('grant execute on function public.%I(jsonb) to authenticated', f);
  end loop;
end $$;
