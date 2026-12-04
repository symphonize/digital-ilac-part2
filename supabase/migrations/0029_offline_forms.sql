-- Full Form XXVII filled offline with documents and a cash fee; the worksite readiness checklist (LA-06) recorded by
-- the field officer and verified by the training officer; the employer labour requisition (LA-04); more worksites.

-- 1. Cash taken by the field officer, and a declaration photographed on the phone ------------------------
alter table public.bocw_payments drop constraint bocw_payments_mode_check;
alter table public.bocw_payments add constraint bocw_payments_mode_check check (mode in ('upi', 'card', 'netbanking', 'cash'));

create or replace function public.bocw_pay(p_app uuid, p_amount numeric, p_mode text) returns void
  language plpgsql security definer set search_path = '' as $$
begin
  if p_mode is null or p_mode not in ('upi', 'card', 'netbanking', 'cash') then raise exception 'missing_fields:payment_mode'; end if;
  -- Order numbers follow the gateway's form: LB and thirteen digits. A cash receipt number is kept with the offline entry.
  insert into public.bocw_payments (application_id, txn, amount, mode)
  values (p_app, 'LB' || (floor(extract(epoch from clock_timestamp()) * 1000))::bigint::text, p_amount, p_mode);
end $$;

create or replace function public.bocw_store_file(p_app uuid, p_kind text, p_data text, p_name text) returns void
  language plpgsql security definer set search_path = '' as $$
declare v_mime text := substring(p_data from '^data:([a-z/+.-]+);base64,');
begin
  if v_mime is null or (p_kind in ('photo', 'signature') and v_mime not in ('image/jpeg', 'image/png'))
     or (p_kind in ('declaration', 'old_card') and v_mime not in ('image/jpeg', 'image/png', 'application/pdf')) then raise exception 'invalid_file'; end if;
  if length(p_data) > 900000 then raise exception 'file_too_large'; end if;
  insert into public.bocw_files (application_id, kind, content, mime, file_name)
  values (p_app, p_kind, p_data, v_mime, left(coalesce(nullif(btrim(p_name), ''), p_kind), 200))
  on conflict (application_id, kind) do update set content = excluded.content, mime = excluded.mime, file_name = excluded.file_name;
end $$;

-- Of several records with one number, the first holds it; a later one held for review does not take its place.
create or replace function public.aadhaar_holder(p_mark text) returns uuid
  language sql stable security definer set search_path = '' as $$
  select x.person_id from (
    select a.person_id, 1 as rank, a.created_at as at from public.bocw_applications a where a.aadhaar_mark = p_mark and a.status in ('pending', 'approved', 'returned')
    union all select s.person_id, 2, s.at from public.bocw_aadhaar s where s.mark = p_mark) x
  order by x.rank, x.at limit 1 $$;

alter table public.outreach_entries add column application_id uuid references public.bocw_applications (id) on delete set null,
  add column receipt text check (length(receipt) between 3 and 40), add column amount numeric(8, 2);
create unique index outreach_receipt on public.outreach_entries (centre_code, lower(receipt)) where receipt is not null;

-- The whole form arrives with the cash receipt. It is searched for duplicates now and goes to the Centre supervisor;
-- a held one keeps its cash record, and cannot be approved until the duplicate is decided.
create or replace function public.submit_outreach(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := (p ->> 'id')::uuid; v_aadhaar text := regexp_replace(coalesce(p ->> 'aadhaar', ''), '\s', '', 'g'); v_receipt text := btrim(coalesce(p ->> 'cash_receipt', ''));
  e public.outreach_entries; r public.persons; a public.bocw_applications; v_out jsonb; v_holder uuid; v_other text; v_result text := 'clear';
begin
  perform public.require_role('registration', 'alo');
  if v_id is null then raise exception 'invalid_value'; end if;
  select * into e from public.outreach_entries where id = v_id;
  if e.id is not null then
    select * into r from public.persons where id = e.person_id;
    return jsonb_build_object('ref', r.ref, 'person_id', r.id, 'application_id', e.application_id, 'status', case when e.result = 'clear' then 'recorded' else 'conflict' end, 'repeat', true);
  end if;
  if v_aadhaar !~ '^[0-9]{12}$' then raise exception 'invalid_aadhaar'; end if;
  if length(v_receipt) not between 3 and 40 then raise exception 'missing_fields:cash_receipt'; end if;
  if exists (select 1 from public.outreach_entries o where o.centre_code = public.my_centre() and lower(o.receipt) = lower(v_receipt)) then raise exception 'receipt_used'; end if;
  v_holder := public.aadhaar_holder(public.bocw_mark(v_aadhaar));

  v_out := public.submit_bocw_unchecked((p - array['id', 'type', 'captured_at', 'cash_receipt', 'person_id']) || jsonb_build_object('kind', 'new', 'payment_mode', 'cash'));
  select * into a from public.bocw_applications where id = (v_out ->> 'id')::uuid;
  select * into r from public.persons where id = a.person_id;

  if v_holder is not null and v_holder <> r.id then
    select c.name_en into v_other from public.persons x join public.centres c on c.code = x.centre_code where x.id = v_holder and x.centre_code <> r.centre_code;
    if v_other is null then
      insert into public.duplicate_cases (person_id, match_id, score, reasons) values (r.id, v_holder, 100, array['aadhaar'])
      on conflict (person_id, match_id) do update set score = 100, reasons = array_prepend('aadhaar', public.duplicate_cases.reasons);
      v_result := 'duplicate';
    else
      v_result := 'other_centre';
    end if;
  end if;
  if v_result = 'clear' and exists (select 1 from public.duplicate_cases d where d.person_id = r.id and d.status = 'open') then v_result := 'duplicate'; end if;
  if v_result <> 'clear' then update public.persons set status = 'review' where id = r.id; end if;

  insert into public.outreach_entries (id, centre_code, person_id, aadhaar_masked, result, other_centre, captured_at, by_name, application_id, receipt, amount)
  values (v_id, r.centre_code, r.id, public.bocw_masked(v_aadhaar), v_result, v_other, coalesce(nullif(p ->> 'captured_at', '')::timestamptz, now()), public.my_name(), a.id, v_receipt, a.amount);
  perform public.note('outreach.received', r.id, jsonb_build_object('reason', v_result));
  return jsonb_build_object('ref', r.ref, 'person_id', r.id, 'application_id', a.id, 'worker_no', a.worker_no, 'status', case when v_result = 'clear' then 'recorded' else 'conflict' end, 'repeat', false);
end $$;

-- The supervisor sees the cash taken, and cannot approve a number registered at another centre.
alter function public.decide_bocw(jsonb) rename to decide_bocw_checked;
create function public.decide_bocw(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
begin
  if p ->> 'decision' in ('approved', 'approve') and exists (select 1 from public.outreach_entries o where o.application_id = (p ->> 'application_id')::uuid and o.result = 'other_centre') then
    raise exception 'aadhaar_registered';
  end if;
  return public.decide_bocw_checked(p);
end $$;

create function public.outreach_receipt(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('registration', 'alo', 'supervisor');
  return (select jsonb_build_object('receipt', o.receipt, 'amount', o.amount, 'by_name', o.by_name, 'captured_at', o.captured_at, 'result', o.result, 'other_centre', o.other_centre)
    from public.outreach_entries o where o.application_id = (p ->> 'application_id')::uuid and o.centre_code = public.my_centre());
end $$;

-- 2. LA-06 Worksite Permission and Readiness Checklist --------------------------------------------------
alter table public.readiness_checks
  add column client_id uuid unique,
  add column location text check (length(location) <= 300),
  add column trip_ref text check (length(trip_ref) <= 40),
  add column batch_ref text check (length(batch_ref) <= 40),
  add column participant_category text check (length(participant_category) <= 80),
  add column action_person text check (length(action_person) <= 120),
  add column corrective_action text check (length(corrective_action) <= 300),
  add column evidence text check (length(evidence) <= 500000),
  add column host_confirmed boolean not null default false,
  add column trainer_confirmed boolean not null default false,
  add column status text not null default 'verified' check (status in ('submitted', 'verified', 'returned')),
  add column verify_note text check (length(verify_note) <= 300),
  add column verified_at timestamptz;
alter table public.readiness_checks alter column officer drop not null;
alter table public.readiness_checks drop constraint readiness_checks_officer_check;
revoke select on public.readiness_checks from authenticated;
drop policy readiness_read on public.readiness_checks;

-- Recorded at the site by the field officer, with or without a connection; the programme officer verifies it later.
create or replace function public.add_readiness_check(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_site uuid := nullif(p ->> 'worksite_id', '')::uuid; v_items jsonb := p -> 'items'; i jsonb; v_decision text := p ->> 'decision'; v_client uuid := nullif(p ->> 'id', '')::uuid;
  v_evidence text := nullif(p ->> 'evidence', ''); r public.readiness_checks;
begin
  perform public.require_role('registration');
  select * into r from public.readiness_checks where client_id = v_client;
  if r.id is not null then return jsonb_build_object('ref', r.ref, 'status', 'recorded', 'repeat', true); end if;
  if not exists (select 1 from public.config_versions where key = 'readiness' and status = 'active' and (value ->> 'enabled')::boolean) then raise exception 'feature_off'; end if;
  if not exists (select 1 from public.worksites where id = v_site and centre_code = public.my_centre()) then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if jsonb_typeof(v_items) = 'string' then v_items := (p ->> 'items')::jsonb; end if;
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
  if p ->> 'host_confirmed' is distinct from 'true' or p ->> 'trainer_confirmed' is distinct from 'true' then raise exception 'missing_fields:host_confirmed'; end if;
  if v_evidence is not null and v_evidence !~ '^data:(image/(jpeg|png|webp)|application/pdf);base64,' then raise exception 'invalid_file'; end if;
  insert into public.readiness_checks (client_id, centre_code, worksite_id, permission_ref, valid_until, visit_date, activity_category, site_host, trainer, location, trip_ref, batch_ref,
    participant_category, permitted_activity, capacity, deficiencies, corrective_action, action_person, decision, restriction, recheck_date, items, evidence, host_confirmed, trainer_confirmed, status, by_name)
  values (v_client, public.my_centre(), v_site, btrim(p ->> 'permission_ref'), nullif(p ->> 'valid_until', '')::date, (p ->> 'visit_date')::date, nullif(btrim(p ->> 'activity_category'), ''),
    btrim(p ->> 'site_host'), btrim(p ->> 'trainer'), nullif(btrim(p ->> 'location'), ''), nullif(upper(btrim(p ->> 'trip_ref')), ''), nullif(upper(btrim(p ->> 'batch_ref')), ''),
    nullif(btrim(p ->> 'participant_category'), ''), nullif(btrim(p ->> 'permitted_activity'), ''), nullif(p ->> 'capacity', '')::int, nullif(btrim(p ->> 'deficiencies'), ''),
    nullif(btrim(p ->> 'corrective_action'), ''), nullif(btrim(p ->> 'action_person'), ''), v_decision, nullif(btrim(p ->> 'restriction'), ''), nullif(p ->> 'recheck_date', '')::date,
    v_items, v_evidence, true, true, 'submitted', public.my_name())
  returning * into r;
  perform public.note('readiness.recorded', null, jsonb_build_object('reason', v_decision));
  return jsonb_build_object('ref', r.ref, 'status', 'recorded', 'repeat', false);
end $$;

create function public.verify_readiness(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.readiness_checks; v_action text := p ->> 'action'; v_note text := btrim(coalesce(p ->> 'note', ''));
begin
  perform public.require_role('training');
  select * into r from public.readiness_checks where id = (p ->> 'readiness_id')::uuid and centre_code = public.my_centre() for update;
  if r.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if r.status <> 'submitted' then raise exception 'already_decided'; end if;
  if v_action is null or v_action not in ('verified', 'returned') then raise exception 'invalid_value'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  update public.readiness_checks set status = v_action, officer = public.my_name(), verify_note = v_note, verified_at = now() where id = r.id;
  perform public.note('readiness.' || v_action, null, jsonb_build_object('reason', r.ref));
  return '{}';
end $$;

create or replace function public.list_readiness(p jsonb default '{}') returns jsonb
  language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'enabled', public.my_role()::text in ('registration', 'supervisor', 'training')
      and coalesce((select (c.value ->> 'enabled')::boolean from public.config_versions c where c.key = 'readiness' and c.status = 'active'), false),
    'rows', case when public.my_role()::text in ('registration', 'supervisor', 'training') then coalesce((
      select jsonb_agg(to_jsonb(r) - 'evidence' - 'client_id' || jsonb_build_object('worksite', w.name, 'employer', w.employer, 'address', w.address, 'has_evidence', r.evidence is not null) order by r.at desc)
      from public.readiness_checks r join public.worksites w on w.id = r.worksite_id
      where r.centre_code = public.my_centre() and (nullif(p ->> 'worksite_id', '') is null or r.worksite_id = (p ->> 'worksite_id')::uuid)), '[]') else '[]'::jsonb end) $$;

create function public.get_readiness_evidence(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare v text;
begin
  perform public.require_role('registration', 'supervisor', 'training');
  select r.evidence into v from public.readiness_checks r where r.id = (p ->> 'id')::uuid and r.centre_code = public.my_centre();
  if v is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return jsonb_build_object('content', v, 'mime', substring(v from '^data:([a-z/+.-]+);base64,'), 'file_name', 'evidence');
end $$;

-- 3. LA-04 Employer Labour Requisition and Worksite Particulars -----------------------------------------
create sequence public.requisition_ref;
create table public.requisitions (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'REQ-' || lpad(nextval('public.requisition_ref')::text, 5, '0'),
  centre_code text not null references public.centres (code),
  employer_id uuid not null references public.employers (id),
  worksite_id uuid references public.worksites (id),
  raised_on date not null default current_date,
  valid_until date not null,
  form jsonb not null,
  lines jsonb not null,
  status text not null default 'submitted' check (status in ('submitted', 'verified', 'approved', 'returned')),
  verification jsonb, review jsonb,
  by_name text, at timestamptz not null default now()
);
alter table public.requisitions enable row level security;
revoke all on public.requisitions from anon, authenticated;
grant select, insert, update on public.requisitions to service_role;
grant usage on sequence public.requisition_ref to service_role;

create function public.save_requisition(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare
  e public.employers; r public.requisitions; v_id uuid := nullif(p ->> 'requisition_id', '')::uuid; v_valid date := nullif(p ->> 'valid_until', '')::date;
  v_lines jsonb := '[]'; v_form jsonb; n int; k text; missing text[] := '{}';
begin
  perform public.require_role('employment', 'employer');
  if public.my_role() = 'employer' then select * into e from public.employers where user_id = auth.uid();
  else select * into e from public.employers where id = nullif(p ->> 'employer_id', '')::uuid and centre_code = public.my_centre(); end if;
  if e.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  foreach k in array array['representative', 'contact', 'worksite_name', 'location', 'site_officer', 'starts_on', 'ends_on', 'working_hours', 'duration', 'reporting_place', 'wage_rate', 'wage_basis', 'pay_frequency', 'pay_method'] loop
    if btrim(coalesce(p ->> k, '')) = '' then missing := missing || k; end if;
  end loop;
  if v_valid is null then missing := missing || 'valid_until'::text; end if;
  if cardinality(missing) > 0 then raise exception 'missing_fields:%', array_to_string(missing, ','); end if;
  if v_valid < current_date or (p ->> 'ends_on')::date < (p ->> 'starts_on')::date then raise exception 'date_past'; end if;
  if (p ->> 'wage_rate')::numeric <= 0 or p ->> 'wage_basis' not in ('day', 'week', 'month') then raise exception 'invalid_value'; end if;
  for n in 1..5 loop
    if btrim(coalesce(p ->> ('trade_' || n), '')) <> '' then
      if coalesce(nullif(p ->> ('workers_' || n), '')::int, 0) not between 1 and 5000 then raise exception 'missing_fields:workers'; end if;
      v_lines := v_lines || jsonb_build_object('trade', left(btrim(p ->> ('trade_' || n)), 120), 'workers', (p ->> ('workers_' || n))::int,
        'qualification', left(btrim(coalesce(p ->> ('qualification_' || n), '')), 200), 'activity', left(btrim(coalesce(p ->> ('activity_' || n), '')), 300));
    end if;
  end loop;
  if jsonb_array_length(v_lines) = 0 then raise exception 'missing_fields:trade'; end if;
  select jsonb_object_agg(key, left(btrim(value), 300)) into v_form from jsonb_each_text(p)
    where key in ('representative', 'contact', 'worksite_name', 'location', 'site_officer', 'starts_on', 'ends_on', 'working_hours', 'duration', 'reporting_place', 'wage_rate', 'wage_basis', 'pay_frequency', 'pay_method', 'conditions', 'transport', 'accommodation');
  if v_id is null then
    insert into public.requisitions (centre_code, employer_id, worksite_id, valid_until, form, lines, by_name)
    values (e.centre_code, e.id, (select w.id from public.worksites w where w.centre_code = e.centre_code and lower(w.name) = lower(btrim(p ->> 'worksite_name')) limit 1), v_valid, v_form, v_lines, public.my_name())
    returning * into r;
  else
    update public.requisitions set valid_until = v_valid, form = v_form, lines = v_lines, status = 'submitted', verification = null, review = null, by_name = public.my_name()
    where id = v_id and employer_id = e.id and status = 'returned' returning * into r;
    if r.id is null then raise exception 'wrong_stage'; end if;
  end if;
  perform public.note('requisition.submitted', null, jsonb_build_object('reason', r.ref));
  return jsonb_build_object('id', r.id, 'ref', r.ref);
end $$;

create function public.verify_requisition(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.requisitions; v_action text := p ->> 'action'; v_record text := btrim(coalesce(p ->> 'record', ''));
begin
  perform public.require_role('employment');
  select * into r from public.requisitions where id = (p ->> 'requisition_id')::uuid and centre_code = public.my_centre() for update;
  if r.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if r.status <> 'submitted' then raise exception 'wrong_stage'; end if;
  if v_action is null or v_action not in ('verified', 'returned') then raise exception 'invalid_value'; end if;
  if length(v_record) < 5 then raise exception 'reason_required'; end if;
  if v_action = 'verified' and length(btrim(coalesce(p ->> 'briefing', ''))) < 5 then raise exception 'missing_fields:briefing'; end if;
  update public.requisitions set status = v_action, verification = jsonb_build_object('record', v_record, 'briefing', btrim(p ->> 'briefing'), 'unresolved', btrim(p ->> 'unresolved'), 'by', public.my_name(), 'on', current_date) where id = r.id;
  perform public.note('requisition.' || v_action, null, jsonb_build_object('reason', r.ref));
  return '{}';
end $$;

-- The supervisor's review records facilitation. Approval opens a vacancy for each trade asked for.
create function public.review_requisition(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.requisitions; v_action text := p ->> 'action'; v_note text := btrim(coalesce(p ->> 'note', '')); l jsonb; v_amount numeric;
begin
  perform public.require_role('supervisor');
  select * into r from public.requisitions where id = (p ->> 'requisition_id')::uuid and centre_code = public.my_centre() for update;
  if r.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if r.status <> 'verified' then raise exception 'wrong_stage'; end if;
  if v_action is null or v_action not in ('approved', 'returned') then raise exception 'invalid_value'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  update public.requisitions set status = v_action, review = jsonb_build_object('note', v_note, 'by', public.my_name(), 'on', current_date) where id = r.id;
  if v_action = 'approved' then
    v_amount := (r.form ->> 'wage_rate')::numeric;
    for l in select * from jsonb_array_elements(r.lines) loop
      insert into public.vacancies (centre_code, employer_id, worksite_id, job_role, skills, wage, wage_amount, wage_period, location, positions)
      values (r.centre_code, r.employer_id, r.worksite_id, l ->> 'trade', nullif(left(l ->> 'qualification', 200), ''), '₹' || trim_scale(v_amount)::text || ' per ' || (r.form ->> 'wage_basis'),
        v_amount, r.form ->> 'wage_basis', left(r.form ->> 'location', 200), (l ->> 'workers')::int);
    end loop;
  end if;
  perform public.note('requisition.' || v_action, null, jsonb_build_object('reason', r.ref));
  return '{}';
end $$;

create function public.list_requisitions(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('employment', 'employer', 'supervisor');
  return (select coalesce(jsonb_agg(to_jsonb(r) || jsonb_build_object('employer', e.name, 'centre', c.name_en) order by r.ref desc), '[]')
    from public.requisitions r join public.employers e on e.id = r.employer_id join public.centres c on c.code = r.centre_code
    where r.centre_code = public.my_centre() and (public.my_role() <> 'employer' or e.user_id = auth.uid()));
end $$;

-- 4. More construction worksites at the Mangalagiri centre ----------------------------------------------
insert into public.worksites (centre_code, name, employer, address)
select 'S12', x.name, x.employer, x.address from (values
  ('AIIMS Staff Quarters Block B', 'Amaravati Infra Works', 'AIIMS Road, Mangalagiri, Guntur District'),
  ('Tadepalli Flyover Piers', 'Krishna Roadways Constructions', 'NH 16 junction, Tadepalli, Guntur District'),
  ('Undavalli Residential Towers', 'Capital City Builders', 'Undavalli, Guntur District'),
  ('Nidamarru School Building', 'Sri Venkateswara Constructions', 'Nidamarru, Mangalagiri Mandal'),
  ('Penumaka Drainage Works', 'Godavari Civil Contractors', 'Penumaka, Tadepalli Mandal')) as x(name, employer, address)
where exists (select 1 from public.centres c where c.code = 'S12')
  and not exists (select 1 from public.worksites w where w.centre_code = 'S12' and lower(w.name) = lower(x.name));

do $$
declare f text;
begin
  foreach f in array array['decide_bocw_checked'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon, authenticated', f);
  end loop;
  execute 'revoke execute on function public.bocw_pay(uuid, numeric, text), public.bocw_store_file(uuid, text, text, text), public.aadhaar_holder(text) from public, anon, authenticated';
  foreach f in array array['submit_outreach', 'decide_bocw', 'outreach_receipt', 'add_readiness_check', 'verify_readiness', 'list_readiness', 'get_readiness_evidence',
      'save_requisition', 'verify_requisition', 'review_requisition', 'list_requisitions'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon', f);
    execute format('grant execute on function public.%I(jsonb) to authenticated', f);
  end loop;
end $$;
