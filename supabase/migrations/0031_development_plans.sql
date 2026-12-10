-- Individual Development Plans and Family Service Coordination (C-19): a plan with its coordinator and the worker's
-- review; actions linked to the counselling, training, employment and referral records; evidence before an action or
-- the plan is closed; monitoring and change of coordinator. No new roles.

-- 1. The plan ------------------------------------------------------------------------------------------
create sequence public.plan_ref;
create sequence public.action_ref;

create table public.development_plans (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'IDP-' || lpad(nextval('public.plan_ref')::text, 5, '0'),
  person_id uuid not null references public.persons (id),
  centre_code text not null references public.centres (code),
  plan_type text not null default 'individual' check (plan_type in ('individual', 'family')),
  title text not null default 'Development plan' check (length(title) between 3 and 200),
  situation text check (length(situation) <= 500),
  needs text[] not null default '{}',
  aspiration text check (length(aspiration) <= 500),
  coordinator_id uuid references public.profiles (id),
  coordinator_name text,
  starts_on date not null default current_date,
  review_on date not null default current_date + 30,
  status text not null default 'draft' check (status in ('draft', 'active', 'closed')),
  review_status text not null default 'pending' check (review_status in ('pending', 'agreed', 'revision', 'declined')),
  preferences text check (length(preferences) <= 500),
  feedback text check (length(feedback) <= 500),
  reviewed_on date, reviewed_by text,
  closure jsonb,
  created_by_name text,
  created_at timestamptz not null default now()
);
create unique index one_open_plan on public.development_plans (person_id) where status <> 'closed';

create table public.plan_events (
  id bigint generated always as identity primary key,
  plan_id uuid not null references public.development_plans (id),
  at timestamptz not null default now(),
  by_name text, role text,
  action text not null,
  detail text check (length(detail) <= 600)
);
alter table public.development_plans enable row level security;
alter table public.plan_events enable row level security;
revoke all on public.development_plans, public.plan_events from anon, authenticated;
grant select, insert, update on public.development_plans, public.plan_events to service_role;

-- 2. Actions: the existing plan items, with who benefits, what proves them and the record they belong to ------
alter table public.plan_items
  add column plan_id uuid references public.development_plans (id),
  add column ref text unique,
  add column member_id uuid references public.household_members (id),
  add column category text check (category in ('counselling', 'training', 'certification', 'employment', 'education_assistance', 'welfare', 'grievance', 'other')),
  add column expected_outcome text check (length(expected_outcome) <= 300),
  add column milestone text check (length(milestone) <= 200),
  add column responsible_role text check (responsible_role in ('registration', 'alo', 'counsellor', 'facilitation', 'training', 'employment', 'supervisor')),
  add column target_date date,
  add column remarks text check (length(remarks) <= 500),
  add column request_id uuid references public.service_requests (id),
  add column referral_id uuid references public.referrals (id),
  add column case_id uuid references public.counselling_cases (id),
  add column enrolment_id uuid references public.enrolments (id),
  add column offer_id uuid references public.offers (id),
  add column outcome text check (length(outcome) <= 500),
  add column milestone_met boolean,
  add column completed_on date,
  add column evidence text check (length(evidence) <= 300),
  add column evidence_file text check (length(evidence_file) <= 900000),
  add column completion_remarks text check (length(completion_remarks) <= 500),
  add column further_follow_up text check (length(further_follow_up) <= 300),
  add column completed_by text,
  add column escalation text check (length(escalation) <= 300),
  add column escalated_at timestamptz;
alter table public.plan_items drop constraint plan_items_status_check;
alter table public.plan_items add constraint plan_items_status_check check (status in ('open', 'done', 'not_pursued'));

create function public.plan_coordinator(p_centre text) returns public.profiles
  language sql stable security definer set search_path = '' as $$
  select * from public.profiles where centre_code = p_centre and role = 'registration' and active order by name_en limit 1 $$;

-- Every action belongs to a plan and carries a number, however it was added.
create function public.place_plan_item() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare w public.persons; c public.profiles;
begin
  if new.ref is null then new.ref := 'ACT-' || lpad(nextval('public.action_ref')::text, 6, '0'); end if;
  if new.plan_id is null then
    select d.id into new.plan_id from public.development_plans d where d.person_id = new.person_id and d.status <> 'closed';
    if new.plan_id is null then
      select * into w from public.persons where id = new.person_id;
      c := public.plan_coordinator(w.centre_code);
      insert into public.development_plans (person_id, centre_code, coordinator_id, coordinator_name, status)
      values (w.id, w.centre_code, c.id, c.name_en, 'active') returning id into new.plan_id;
    end if;
  end if;
  return new;
end $$;
create trigger plan_item_placed before insert on public.plan_items for each row execute function public.place_plan_item();

-- Actions recorded before this script move into a plan of their own, unchanged.
do $$
declare w record; c public.profiles; v_plan uuid;
begin
  for w in select distinct p.id, p.centre_code from public.plan_items i join public.persons p on p.id = i.person_id loop
    c := public.plan_coordinator(w.centre_code);
    insert into public.development_plans (person_id, centre_code, coordinator_id, coordinator_name, status)
    values (w.id, w.centre_code, c.id, c.name_en, 'active') returning id into v_plan;
    update public.plan_items set plan_id = v_plan where person_id = w.id;
  end loop;
  update public.plan_items set ref = 'ACT-' || lpad(nextval('public.action_ref')::text, 6, '0') where ref is null;
end $$;

-- 3. Counselling for the worker: the worker has a place in the household list, kept out of the family and its counts --
alter table public.household_members drop constraint household_members_relation_check;
alter table public.household_members add constraint household_members_relation_check check (relation in ('spouse', 'son', 'daughter', 'parent', 'sibling', 'other', 'self'));
alter table public.counselling_cases add column worker_case boolean not null default false;

create function public.mark_worker_case() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  new.worker_case := exists (select 1 from public.household_members m where m.id = new.member_id and m.relation = 'self');
  return new;
end $$;
create trigger worker_case_marked before insert on public.counselling_cases for each row execute function public.mark_worker_case();

-- The dependent figures in reports stay about dependents.
create view public.dependent_cases as select * from public.counselling_cases where not worker_case;
revoke all on public.dependent_cases from anon, authenticated;
do $$
declare f record; def text;
begin
  for f in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'measure_rows%' loop
    def := pg_get_functiondef(f.oid);
    if position('public.counselling_cases' in def) > 0 then execute replace(def, 'public.counselling_cases', 'public.dependent_cases'); end if;
  end loop;
  -- The household shown on a worker's record is the family, not the worker.
  for f in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'get_person%' loop
    def := pg_get_functiondef(f.oid);
    if position('where m.person_id = x.id)' in def) > 0 then execute replace(def, 'where m.person_id = x.id)', 'where m.person_id = x.id and m.relation <> ''self'')'); end if;
  end loop;
end $$;

create function public.worker_member(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare w public.persons; m public.household_members;
begin
  perform public.require_role('registration', 'alo', 'counsellor');
  w := public.editable_person((p ->> 'person_id')::uuid);
  select * into m from public.household_members where person_id = w.id and relation = 'self';
  if m.id is null then
    insert into public.household_members (person_id, name, relation, dob, gender, occupation) values (w.id, w.name_en, 'self', w.dob, w.gender, w.occupation) returning * into m;
  end if;
  return jsonb_build_object('id', m.id, 'ref', m.ref);
end $$;

-- 4. Creating the plan and its actions ----------------------------------------------------------------
create function public.plan_log(p_plan uuid, p_action text, p_detail text default null) returns void
  language plpgsql security definer set search_path = '' as $$
begin
  insert into public.plan_events (plan_id, by_name, role, action, detail)
  select p_plan, x.name_en, x.role::text, p_action, left(p_detail, 600) from public.profiles x where x.id = auth.uid();
  perform public.note('plan.' || p_action, (select person_id from public.development_plans where id = p_plan), jsonb_build_object('reason', left(coalesce(p_detail, ''), 300)));
end $$;

create function public.save_plan(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare
  w public.persons; d public.development_plans; c public.profiles; v_needs text[]; v_start date := nullif(p ->> 'starts_on', '')::date; v_review date := nullif(p ->> 'review_on', '')::date;
  v_title text := btrim(coalesce(p ->> 'title', '')); v_situation text := btrim(coalesce(p ->> 'situation', ''));
begin
  perform public.require_role('registration', 'alo');
  w := public.editable_person((p ->> 'person_id')::uuid);
  select coalesce(array_agg(x), '{}') into v_needs from jsonb_array_elements_text(case when jsonb_typeof(p -> 'needs') = 'array' then p -> 'needs' else '[]'::jsonb end) x
    where x in ('skill', 'counselling', 'employment', 'rpl', 'certification', 'entrepreneurship', 'welfare', 'dependent_education', 'scholarship', 'vocational', 'grievance', 'other');
  if length(v_title) < 3 or length(v_situation) < 3 or cardinality(v_needs) = 0 or v_start is null or v_review is null then
    raise exception 'missing_fields:title,situation,needs,starts_on,review_on';
  end if;
  if v_review < v_start then raise exception 'date_past'; end if;
  select * into d from public.development_plans where person_id = w.id and status <> 'closed' for update;
  if d.id is null then
    if (select role from public.profiles where id = auth.uid()) = 'registration' then select * into c from public.profiles where id = auth.uid();
    else c := public.plan_coordinator(w.centre_code); end if;
    insert into public.development_plans (person_id, centre_code, coordinator_id, coordinator_name, created_by_name)
    values (w.id, w.centre_code, c.id, c.name_en, public.my_name()) returning * into d;
    perform public.plan_log(d.id, 'created', d.ref);
  else
    perform public.plan_log(d.id, 'changed', d.ref);
  end if;
  update public.development_plans set plan_type = coalesce(nullif(p ->> 'plan_type', ''), 'individual'), title = v_title, situation = left(v_situation, 500), needs = v_needs,
    aspiration = nullif(left(btrim(p ->> 'aspiration'), 500), ''), starts_on = v_start, review_on = v_review where id = d.id;
  return jsonb_build_object('id', d.id, 'ref', d.ref);
end $$;

create function public.save_action(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare
  w public.persons; d public.development_plans; i public.plan_items; v_member uuid := nullif(p ->> 'beneficiary', '')::uuid;
  v_role text := p ->> 'responsible_role'; v_owner text := btrim(coalesce(p ->> 'owner', '')); v_follow date := nullif(p ->> 'follow_up', '')::date;
  v_id uuid := nullif(p ->> 'action_id', '')::uuid;
begin
  perform public.require_role('registration', 'alo');
  w := public.editable_person((p ->> 'person_id')::uuid);
  select * into d from public.development_plans where person_id = w.id and status <> 'closed';
  if d.id is null then raise exception 'no_plan'; end if;
  if v_member is not null and not exists (select 1 from public.household_members m where m.id = v_member and m.person_id = w.id) then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if v_member is not null and exists (select 1 from public.household_members m where m.id = v_member and m.relation = 'self') then v_member := null; end if;
  if coalesce(p ->> 'category', '') = '' or length(btrim(coalesce(p ->> 'goal', ''))) < 3 or length(btrim(coalesce(p ->> 'action', ''))) < 3
     or length(btrim(coalesce(p ->> 'expected_outcome', ''))) < 3 or length(btrim(coalesce(p ->> 'milestone', ''))) < 3 or v_follow is null then
    raise exception 'missing_fields:category,goal,action,expected_outcome,milestone,follow_up';
  end if;
  if not exists (select 1 from public.profiles x where x.centre_code = w.centre_code and x.active and x.name_en = v_owner and x.role::text = v_role) then raise exception 'missing_fields:owner'; end if;
  if v_id is null then
    if v_follow < current_date then raise exception 'follow_up_past'; end if;
    insert into public.plan_items (person_id, plan_id, goal, action, owner, follow_up) values (w.id, d.id, btrim(p ->> 'goal'), btrim(p ->> 'action'), v_owner, v_follow) returning * into i;
  else
    select * into i from public.plan_items where id = v_id and plan_id = d.id and status = 'open';
    if i.id is null then raise exception 'wrong_stage'; end if;
  end if;
  update public.plan_items set member_id = v_member, category = p ->> 'category', goal = btrim(p ->> 'goal'), action = btrim(p ->> 'action'), expected_outcome = btrim(p ->> 'expected_outcome'),
    milestone = btrim(p ->> 'milestone'), responsible_role = v_role, owner = v_owner, follow_up = v_follow, target_date = nullif(p ->> 'target_date', '')::date,
    remarks = nullif(left(btrim(p ->> 'remarks'), 500), ''), request_id = (select s.id from public.service_requests s where s.id = nullif(p ->> 'request_id', '')::uuid and s.person_id = w.id),
    referral_id = coalesce((select r.id from public.referrals r where r.id = nullif(p ->> 'referral_id', '')::uuid and r.person_id = w.id), referral_id)
  where id = i.id;
  perform public.plan_log(d.id, case when v_id is null then 'action_assigned' when i.owner <> v_owner then 'action_reassigned' else 'action_changed' end, i.ref || ' · ' || v_owner || ' · ' || btrim(p ->> 'goal'));
  return jsonb_build_object('id', i.id, 'ref', i.ref);
end $$;

-- The worker agrees, asks for changes or declines; an officer may record it for them.
create function public.review_plan(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare d public.development_plans; v_status text := p ->> 'review_status'; v_pref text := nullif(left(btrim(p ->> 'preferences'), 500), ''); v_worker boolean;
begin
  perform public.require_role('registration', 'alo', 'worker');
  v_worker := public.my_role() = 'worker';
  if v_worker then
    select * into d from public.development_plans where person_id = public.my_person() and status <> 'closed' for update;
  else
    perform public.editable_person((p ->> 'person_id')::uuid);
    select * into d from public.development_plans where person_id = (p ->> 'person_id')::uuid and status <> 'closed' for update;
    if p ->> 'discussed' is distinct from 'true' then raise exception 'missing_fields:discussed'; end if;
  end if;
  if d.id is null then raise exception 'no_plan'; end if;
  if v_status is null or v_status not in ('agreed', 'revision', 'declined') then raise exception 'invalid_value'; end if;
  if v_status <> 'agreed' and coalesce(length(v_pref), 0) < 3 then raise exception 'missing_fields:preferences'; end if;
  update public.development_plans set review_status = v_status, preferences = v_pref, feedback = nullif(left(btrim(p ->> 'feedback'), 500), ''), reviewed_on = current_date,
    reviewed_by = case when v_worker then public.my_name() else public.my_name() || ' (recorded for the worker)' end,
    status = case when v_status = 'agreed' then 'active' else status end where id = d.id;
  perform public.plan_log(d.id, 'reviewed', v_status || coalesce(' · ' || v_pref, ''));
  return '{}';
end $$;

-- 5. Doing the work: the assigned officer links the service record and gives the evidence -------------------
-- The action, for whoever may work on it.
create function public.plan_action_for(p_id uuid) returns public.plan_items
  language plpgsql security definer set search_path = '' as $$
declare i public.plan_items;
begin
  perform public.require_role('registration', 'alo', 'supervisor', 'counsellor', 'facilitation', 'training', 'employment');
  select * into i from public.plan_items where id = p_id;
  if i.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  -- Facilitation, training and employment officers work only on actions that name them.
  if public.my_role() in ('facilitation', 'training', 'employment') and i.owner is distinct from public.my_name() then raise exception using errcode = '42501', message = 'not_permitted'; end if;
  if not exists (select 1 from public.persons w where w.id = i.person_id and w.centre_code = public.my_centre()) then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return i;
end $$;

-- A service record may be linked only when it belongs to this worker, or to the family member the action is for.
create function public.link_action(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare i public.plan_items;
begin
  i := public.plan_action_for((p ->> 'action_id')::uuid);
  if i.status <> 'open' then raise exception 'wrong_stage'; end if;
  update public.plan_items set
    referral_id = coalesce((select r.id from public.referrals r where r.id = nullif(p ->> 'referral_id', '')::uuid and r.person_id = i.person_id), referral_id),
    case_id = coalesce((select c.id from public.counselling_cases c join public.household_members m on m.id = c.member_id where c.id = nullif(p ->> 'case_id', '')::uuid and c.person_id = i.person_id
        and (m.id = i.member_id or (i.member_id is null and m.relation = 'self'))), case_id),
    enrolment_id = coalesce((select e.id from public.enrolments e where e.id = nullif(p ->> 'enrolment_id', '')::uuid and e.person_id = i.person_id), enrolment_id),
    offer_id = coalesce((select o.id from public.offers o where o.id = nullif(p ->> 'offer_id', '')::uuid and o.person_id = i.person_id), offer_id),
    remarks = coalesce(nullif(left(btrim(p ->> 'remarks'), 500), ''), remarks)
  where id = i.id;
  perform public.plan_log(i.plan_id, 'record_linked', i.ref);
  return '{}';
end $$;

create or replace function public.complete_plan_item(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare
  i public.plan_items; v_outcome text := btrim(coalesce(p ->> 'outcome', '')); v_evidence text := btrim(coalesce(p ->> 'evidence', ''));
  v_on date := nullif(p ->> 'completed_on', '')::date; v_file text := nullif(p ->> 'evidence_file', ''); v_ready boolean := true;
begin
  perform public.link_action(p || jsonb_build_object('action_id', coalesce(p ->> 'action_id', p ->> 'item_id')));
  i := public.plan_action_for(coalesce(p ->> 'action_id', p ->> 'item_id')::uuid);
  perform public.editable_person(i.person_id);
  if length(v_outcome) < 5 or length(v_evidence) < 3 or v_on is null then raise exception 'missing_fields:outcome,evidence,completed_on'; end if;
  if v_on > current_date then raise exception 'invalid_value'; end if;
  if v_file is not null and v_file !~ '^data:(image/(jpeg|png|webp)|application/pdf);base64,' then raise exception 'invalid_file'; end if;
  -- What each service counts as done is taken from its own record, not from this form.
  if i.category = 'counselling' then
    v_ready := exists (select 1 from public.counselling_cases c where c.id = i.case_id and (c.assessment is not null or exists (select 1 from public.appointments a where a.case_id = c.id and a.status = 'attended')));
  elsif i.category = 'training' then
    v_ready := exists (select 1 from public.enrolments e where e.id = i.enrolment_id and e.status = 'completed');
  elsif i.category = 'certification' then
    v_ready := v_file is not null or i.evidence_file is not null;
  elsif i.category = 'employment' then
    v_ready := exists (select 1 from public.offers o where o.id = i.offer_id and o.status = 'joined');
  elsif i.category in ('education_assistance', 'welfare') then
    v_ready := exists (select 1 from public.referrals r where r.id = i.referral_id and r.status = 'closed')
      or exists (select 1 from public.case_referrals r where r.case_id = i.case_id and r.validation = 'validated');
  end if;
  if not v_ready then raise exception 'record_not_ready'; end if;
  update public.plan_items set status = 'done', outcome = left(v_outcome, 500), evidence = left(v_evidence, 300), evidence_file = coalesce(v_file, evidence_file), completed_on = v_on,
    milestone_met = coalesce(p ->> 'milestone_met', 'true') = 'true', completion_remarks = nullif(left(btrim(p ->> 'completion_remarks'), 500), ''),
    further_follow_up = nullif(left(btrim(p ->> 'further_follow_up'), 300), ''), completed_by = public.my_name() where id = i.id;
  perform public.plan_log(i.plan_id, 'action_completed', i.ref || ' · ' || v_outcome);
  return '{}';
end $$;

-- A need that will not be pursued is closed on its own, with the reason; nothing else closes with it.
create function public.drop_action(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare i public.plan_items; v_reason text := btrim(coalesce(p ->> 'reason', ''));
begin
  perform public.require_role('registration', 'alo');
  i := public.plan_action_for((p ->> 'action_id')::uuid);
  if i.status <> 'open' then raise exception 'wrong_stage'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  update public.plan_items set status = 'not_pursued', outcome = left(v_reason, 500), completed_on = current_date, completed_by = public.my_name() where id = i.id;
  perform public.plan_log(i.plan_id, 'action_not_pursued', i.ref || ' · ' || v_reason);
  return '{}';
end $$;

create function public.escalate_action(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare i public.plan_items; v_note text := btrim(coalesce(p ->> 'note', ''));
begin
  perform public.require_role('supervisor');
  i := public.plan_action_for((p ->> 'action_id')::uuid);
  if i.status <> 'open' then raise exception 'wrong_stage'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  update public.plan_items set escalation = left(v_note, 300), escalated_at = now() where id = i.id;
  perform public.plan_log(i.plan_id, 'escalated', i.ref || ' · ' || i.owner || ' · ' || v_note);
  return '{}';
end $$;

create function public.reassign_coordinator(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare d public.development_plans; x public.profiles; v_reason text := btrim(coalesce(p ->> 'reason', ''));
begin
  perform public.require_role('supervisor');
  select * into d from public.development_plans where id = (p ->> 'plan_id')::uuid and centre_code = public.my_centre() and status <> 'closed' for update;
  if d.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  select * into x from public.profiles where id = (p ->> 'staff_id')::uuid and centre_code = d.centre_code and active and role in ('registration', 'alo', 'counsellor');
  if x.id is null or x.id is not distinct from d.coordinator_id then raise exception 'missing_fields:coordinator'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  update public.development_plans set coordinator_id = x.id, coordinator_name = x.name_en where id = d.id;
  perform public.plan_log(d.id, 'coordinator_changed', coalesce(d.coordinator_name, '—') || ' → ' || x.name_en || ' · ' || v_reason);
  return '{}';
end $$;

create function public.close_plan(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare d public.development_plans; v_summary text := btrim(coalesce(p ->> 'summary', ''));
begin
  select * into d from public.development_plans where id = (p ->> 'plan_id')::uuid and centre_code = public.my_centre() for update;
  if d.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  -- The registration desk, or whoever now coordinates the plan.
  if d.coordinator_id is distinct from auth.uid() then perform public.require_role('registration', 'alo'); end if;
  if d.status = 'closed' then raise exception 'wrong_stage'; end if;
  if d.review_status <> 'agreed' then raise exception 'review_needed'; end if;
  if exists (select 1 from public.plan_items where plan_id = d.id and status = 'open') then raise exception 'actions_open'; end if;
  if not exists (select 1 from public.plan_items where plan_id = d.id and status = 'done' and evidence is not null) then raise exception 'record_not_ready'; end if;
  if length(v_summary) < 5 or p ->> 'worker_reviewed' is distinct from 'true' then raise exception 'missing_fields:summary,worker_reviewed'; end if;
  update public.development_plans set status = 'closed', closure = jsonb_build_object('summary', left(v_summary, 500), 'by', public.my_name(), 'on', current_date) where id = d.id;
  perform public.plan_log(d.id, 'closed', v_summary);
  return '{}';
end $$;

-- 6. Reading --------------------------------------------------------------------------------------------
create function public.action_json(p_id uuid) returns jsonb
  language sql stable security definer set search_path = '' as $$
  select to_jsonb(i) - 'evidence_file' || jsonb_build_object(
    'has_file', i.evidence_file is not null,
    'beneficiary', coalesce(m.name, w.name_en), 'relation', coalesce(m.relation, 'self'),
    'request', (select s.ref || ' · ' || s.details from public.service_requests s where s.id = i.request_id),
    'referral', (select r.ref || ' · ' || r.scheme from public.referrals r where r.id = i.referral_id), 'referral_status', (select r.status from public.referrals r where r.id = i.referral_id),
    'case', (select c.ref from public.counselling_cases c where c.id = i.case_id), 'case_status', (select c.status from public.counselling_cases c where c.id = i.case_id),
    'enrolment', (select b.ref || ' · ' || b.title from public.enrolments e join public.training_batches b on b.id = e.batch_id where e.id = i.enrolment_id), 'enrolment_status', (select e.status from public.enrolments e where e.id = i.enrolment_id),
    'offer', (select o.ref || ' · ' || v.job_role from public.offers o join public.vacancies v on v.id = o.vacancy_id where o.id = i.offer_id), 'offer_status', (select o.status from public.offers o where o.id = i.offer_id))
  from public.plan_items i join public.persons w on w.id = i.person_id left join public.household_members m on m.id = i.member_id where i.id = p_id $$;

create function public.get_plan(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare w public.persons; d public.development_plans;
begin
  perform public.require_role('registration', 'alo', 'counsellor', 'supervisor');
  select * into w from public.persons where id = (p ->> 'person_id')::uuid and centre_code = public.my_centre();
  if w.id is null then return null; end if;
  select * into d from public.development_plans where person_id = w.id order by (status <> 'closed') desc, created_at desc limit 1;
  return jsonb_build_object(
    'plan', case when d.id is null then null else to_jsonb(d) || jsonb_build_object('centre', (select name_en from public.centres where code = d.centre_code)) end,
    'actions', (select coalesce(jsonb_agg(public.action_json(i.id) order by (i.status <> 'open'), i.follow_up, i.ref), '[]') from public.plan_items i where i.plan_id = d.id),
    'events', (select coalesce(jsonb_agg(to_jsonb(e) order by e.id desc), '[]') from public.plan_events e where e.plan_id = d.id),
    'members', (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'ref', m.ref, 'name', m.name, 'relation', m.relation) order by m.ref), '[]') from public.household_members m where m.person_id = w.id and m.relation <> 'self'),
    'staff', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name_en, 'role', x.role) order by x.role, x.name_en), '[]') from public.profiles x
      where x.centre_code = w.centre_code and x.active and x.role in ('registration', 'alo', 'counsellor', 'facilitation', 'training', 'employment', 'supervisor')),
    'requests', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'text', s.ref || ' · ' || s.details) order by s.ref), '[]') from public.service_requests s where s.person_id = w.id),
    'referrals', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'text', r.ref || ' · ' || r.scheme) order by r.ref), '[]') from public.referrals r where r.person_id = w.id));
end $$;

create function public.get_action(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare i public.plan_items; w public.persons; v_member uuid;
begin
  i := public.plan_action_for((p ->> 'action_id')::uuid);
  select * into w from public.persons where id = i.person_id;
  v_member := coalesce(i.member_id, (select m.id from public.household_members m where m.person_id = w.id and m.relation = 'self'));
  return public.action_json(i.id) || jsonb_build_object(
    'worker', w.name_en, 'worker_ref', w.ref, 'plan_ref', (select ref from public.development_plans where id = i.plan_id),
    'member_ref', (select ref from public.household_members where id = v_member),
    'cases', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'text', c.ref || ' · ' || c.member_name) order by c.ref), '[]') from public.counselling_cases c where c.member_id = v_member),
    'enrolments', (select coalesce(jsonb_agg(jsonb_build_object('id', e.id, 'text', b.ref || ' · ' || b.title, 'status', e.status) order by b.ref), '[]') from public.enrolments e join public.training_batches b on b.id = e.batch_id where e.person_id = w.id),
    'offers', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'text', o.ref || ' · ' || v.job_role, 'status', o.status) order by o.ref), '[]') from public.offers o join public.vacancies v on v.id = o.vacancy_id where o.person_id = w.id),
    'referrals', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'text', r.ref || ' · ' || r.scheme, 'status', r.status) order by r.ref), '[]') from public.referrals r where r.person_id = w.id));
end $$;

create function public.get_action_file(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare i public.plan_items;
begin
  i := public.plan_action_for((p ->> 'action_id')::uuid);
  if i.evidence_file is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return jsonb_build_object('content', i.evidence_file, 'mime', substring(i.evidence_file from '^data:([a-z/+.-]+);base64,'), 'file_name', i.ref);
end $$;

-- The worker's own plan. An adult family member's details are not shown through the household link.
create function public.my_plan(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare d public.development_plans;
begin
  perform public.require_role('worker');
  select * into d from public.development_plans where person_id = public.my_person() order by (status <> 'closed') desc, created_at desc limit 1;
  if d.id is null then return null; end if;
  return jsonb_build_object('ref', d.ref, 'title', d.title, 'status', d.status, 'centre', (select name_en from public.centres where code = d.centre_code), 'coordinator', d.coordinator_name,
    'review_status', d.review_status, 'preferences', d.preferences, 'feedback', d.feedback, 'review_on', d.review_on,
    'actions', (select coalesce(jsonb_agg(
        case when i.member_id is null or m.dob > current_date - interval '18 years' then
          jsonb_build_object('ref', i.ref, 'goal', i.goal, 'action', i.action, 'beneficiary', coalesce(m.name, null), 'family', false, 'owner', i.owner, 'role', i.responsible_role,
            'follow_up', i.follow_up, 'status', i.status, 'milestone', i.milestone, 'milestone_met', i.milestone_met, 'outcome', i.outcome, 'completed_on', i.completed_on)
        else jsonb_build_object('ref', i.ref, 'family', true, 'owner', i.owner, 'role', i.responsible_role, 'follow_up', i.follow_up, 'status', i.status) end
        order by (i.status <> 'open'), i.follow_up), '[]')
      from public.plan_items i left join public.household_members m on m.id = i.member_id where i.plan_id = d.id));
end $$;

create function public.plan_monitor(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare v_centre text := public.my_centre();
begin
  perform public.require_role('supervisor', 'registration', 'alo');
  return (
    with plans as (select d.*, w.name_en as worker, w.ref as worker_ref from public.development_plans d join public.persons w on w.id = d.person_id where d.centre_code = v_centre),
         items as (select i.*, pl.ref as plan_ref, pl.worker, pl.person_id as who from public.plan_items i join plans pl on pl.id = i.plan_id)
    select jsonb_build_object(
      'total', (select count(*) from plans), 'active', (select count(*) from plans where status <> 'closed'), 'completed', (select count(*) from plans where status = 'closed'),
      'pending', (select count(*) from items where status = 'open'), 'overdue', (select count(*) from items where status = 'open' and follow_up < current_date),
      'staff', (select coalesce(jsonb_agg(to_jsonb(s) order by s.owner), '[]') from (select owner, count(*) filter (where status = 'open') as open, count(*) filter (where status = 'open' and follow_up < current_date) as overdue, count(*) filter (where status = 'done') as done from items group by owner) s),
      'late', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'ref', ref, 'person_id', who, 'worker', worker, 'goal', goal, 'owner', owner, 'follow_up', follow_up, 'escalation', escalation) order by follow_up), '[]') from items where status = 'open' and follow_up < current_date),
      'referrals', (select coalesce(jsonb_agg(jsonb_build_object('ref', r.ref, 'scheme', r.scheme, 'status', r.status, 'worker', i.worker, 'person_id', i.who, 'owner', i.owner, 'due', r.due_at) order by r.due_at), '[]')
        from items i join public.referrals r on r.id = i.referral_id where r.status <> 'closed'),
      'plans', (select coalesce(jsonb_agg(jsonb_build_object('id', pl.id, 'ref', pl.ref, 'person_id', pl.person_id, 'worker', pl.worker, 'worker_ref', pl.worker_ref, 'title', pl.title, 'coordinator', pl.coordinator_name, 'status', pl.status,
          'review_status', pl.review_status, 'review_on', pl.review_on, 'open', (select count(*) from items i where i.plan_id = pl.id and i.status = 'open'),
          'overdue', (select count(*) from items i where i.plan_id = pl.id and i.status = 'open' and i.follow_up < current_date)) order by pl.ref desc), '[]') from plans pl)));
end $$;

-- The officer's work queue says which plan and for whom.
create or replace function public.list_follow_ups(p jsonb default '{}') returns jsonb
  language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'ref', i.ref, 'person_id', x.id, 'worker_ref', x.ref, 'name_en', x.name_en, 'name_te', x.name_te,
    'goal', i.goal, 'action', i.action, 'follow_up', i.follow_up, 'overdue', i.follow_up < current_date, 'beneficiary', m.name, 'escalation', i.escalation,
    'plan', (select d.ref from public.development_plans d where d.id = i.plan_id)) order by i.follow_up), '[]')
  from public.plan_items i
  join public.persons x on x.id = i.person_id
  left join public.household_members m on m.id = i.member_id
  join public.profiles pr on pr.id = auth.uid() and pr.active
  where i.status = 'open' and x.status <> 'linked' and x.centre_code = pr.centre_code and i.owner = pr.name_en $$;

do $$
declare f text;
begin
  execute 'revoke execute on function public.plan_coordinator(text), public.place_plan_item(), public.mark_worker_case(), public.plan_log(uuid, text, text), public.plan_action_for(uuid), public.action_json(uuid) from public, anon, authenticated';
  foreach f in array array['worker_member', 'save_plan', 'save_action', 'review_plan', 'link_action', 'complete_plan_item', 'drop_action', 'escalate_action', 'reassign_coordinator', 'close_plan',
      'get_plan', 'get_action', 'get_action_file', 'my_plan', 'plan_monitor', 'list_follow_ups'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon', f);
    execute format('grant execute on function public.%I(jsonb) to authenticated', f);
  end loop;
end $$;
