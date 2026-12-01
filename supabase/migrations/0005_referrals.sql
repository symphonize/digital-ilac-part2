-- DEM-03: worker service requests, departmental referrals with a service clock, deficiency,
-- manual route, escalation, verified closure, the clock rule, and dashboard reads.

alter table public.profiles add column department text;
-- The department officer account serves the Labour Department.
update public.profiles set department = 'labour' where role = 'department';

create sequence public.referral_ref;
create sequence public.request_ref;

create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'REQ-' || lpad(nextval('public.request_ref')::text, 6, '0'),
  person_id uuid not null references public.persons (id),
  centre_code text not null references public.centres (code),
  kind text not null check (kind in ('service', 'grievance')),
  details text not null check (length(details) between 5 and 500),
  status text not null default 'open' check (status in ('open', 'referred', 'closed')),
  response text,
  created_at timestamptz not null default now()
);

create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'REF-' || lpad(nextval('public.referral_ref')::text, 6, '0'),
  centre_code text not null references public.centres (code),
  person_id uuid not null references public.persons (id),
  -- Only what the department needs to act is copied onto the referral.
  person_ref text not null, person_name text not null,
  request_id uuid unique references public.service_requests (id),
  department text not null check (department in ('labour', 'education', 'health', 'civil_supplies', 'skill')),
  scheme text not null check (length(scheme) between 3 and 150),
  need text not null check (length(need) between 5 and 500),
  channel text not null default 'portal' check (channel in ('portal', 'manual')),
  status text not null default 'submitted' check (status in ('submitted', 'acknowledged', 'returned', 'decided', 'closure_requested', 'closed')),
  clock_start timestamptz not null default now(),
  sla_days int not null,
  paused_at timestamptz, paused_total interval not null default '0',
  due_at timestamptz not null,
  ack_reference text, acknowledged_at timestamptz,
  deficiency text, resubmission text,
  dispatch_method text, dispatch_reference text,
  outcome text check (outcome in ('approved', 'provided', 'refused')), outcome_note text, outcome_evidence text, decided_at timestamptz,
  closure_evidence text, closure_by uuid, closed_at timestamptz,
  escalated_at timestamptz, escalation_reason text, follow_up_owner text, follow_up_note text,
  created_at timestamptz not null default now()
);
create index referrals_centre on public.referrals (centre_code, status, due_at);

create table public.referral_events (
  id bigint generated always as identity primary key,
  referral_id uuid not null references public.referrals (id),
  at timestamptz not null default now(),
  action text not null, note text, by_name text, by_role public.app_role
);

create function public.my_district() returns text
  language sql stable security definer set search_path = ''
  as $$ select district from public.profiles where id = auth.uid() and active $$;
create function public.my_department() returns text
  language sql stable security definer set search_path = ''
  as $$ select department from public.profiles where id = auth.uid() and active $$;
create function public.my_person() returns uuid
  language sql stable security definer set search_path = ''
  as $$ select id from public.persons where user_id = auth.uid() $$;

alter table public.service_requests enable row level security;
alter table public.referrals enable row level security;
alter table public.referral_events enable row level security;

create policy requests_read on public.service_requests for select to authenticated using (
  (public.my_role() in ('facilitation', 'supervisor') and centre_code = public.my_centre())
  or (public.my_role() = 'worker' and person_id = public.my_person()));
create policy referrals_read on public.referrals for select to authenticated using (
  (public.my_role() in ('facilitation', 'supervisor') and centre_code = public.my_centre())
  or (public.my_role() = 'department' and department = public.my_department())
  or (public.my_role() = 'district' and centre_code in (select c.code from public.centres c where c.district = public.my_district()))
  or (public.my_role() = 'worker' and person_id = public.my_person()));
create policy events_read on public.referral_events for select to authenticated
  using (public.my_role() <> 'worker' and exists (select 1 from public.referrals r where r.id = referral_id));
-- The facilitation officer chooses a worker of their centre when creating a referral.
create policy persons_facilitation on public.persons for select to authenticated
  using (public.my_role() = 'facilitation' and centre_code = public.my_centre());

revoke all on public.service_requests, public.referrals, public.referral_events from anon, authenticated;
grant select on public.service_requests, public.referrals, public.referral_events to authenticated;
grant select, insert, update on public.referrals, public.referral_events to service_role;
grant usage on sequence public.referral_ref to service_role;

-- Clock rule: a referral is due sla_days after its clock starts, plus any time it spent returned for deficiency.
alter table public.config_versions drop constraint config_versions_key_check;
alter table public.config_versions add constraint config_versions_key_check check (key in ('intake', 'field', 'referral'));
insert into public.config_versions (key, version, value, status, created_by_name)
  values ('referral', 1, '{"sla_days": 15, "required": []}', 'active', 'Initial setting');

create function public.referral_event(p_id uuid, p_action text, p_note text default null) returns void
  language plpgsql security definer set search_path = '' as $$
declare v_person uuid; v_ref text;
begin
  insert into public.referral_events (referral_id, action, note, by_name, by_role)
  select p_id, p_action, p_note, pr.name_en, pr.role from public.profiles pr where pr.id = auth.uid();
  select person_id, ref into v_person, v_ref from public.referrals where id = p_id;
  perform public.note('referral.' || p_action, v_person, jsonb_strip_nulls(jsonb_build_object('referral', v_ref, 'reason', p_note)));
end $$;

-- The referral the caller may act on, locked until the transaction ends.
create function public.actionable_referral(p_id uuid) returns public.referrals
  language plpgsql security definer set search_path = '' as $$
declare r public.referrals;
begin
  select * into r from public.referrals x where x.id = p_id and (
    (public.my_role() in ('facilitation', 'supervisor') and x.centre_code = public.my_centre())
    or (public.my_role() = 'department' and x.department = public.my_department())
    or (public.my_role() = 'district' and x.centre_code in (select c.code from public.centres c where c.district = public.my_district())))
  for update;
  if r.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return r;
end $$;

create function public.submit_service_request(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_person public.persons;
begin
  perform public.require_role('worker');
  select * into v_person from public.persons where user_id = auth.uid();
  if v_person.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  insert into public.service_requests (person_id, centre_code, kind, details)
  values (v_person.id, v_person.centre_code, p ->> 'kind', btrim(p ->> 'details'));
  perform public.note('request.submitted', v_person.id, jsonb_build_object('kind', p ->> 'kind'));
  return '{}';
end $$;

create function public.create_referral(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_person public.persons; v_request public.service_requests; v_days int; r public.referrals; v_consent boolean;
begin
  perform public.require_role('facilitation');
  if nullif(p ->> 'request_id', '') is not null then
    select * into v_request from public.service_requests where id = (p ->> 'request_id')::uuid and centre_code = public.my_centre() for update;
    if v_request.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
    if v_request.status <> 'open' then raise exception 'already_decided'; end if;
  end if;
  v_person := public.editable_person(coalesce(v_request.person_id, nullif(p ->> 'person_id', '')::uuid));
  select given into v_consent from public.consents where person_id = v_person.id and purpose = 'referral' order by id desc limit 1;
  if p ->> 'consent' = 'true' and v_consent is distinct from true then
    insert into public.consents (person_id, purpose, given) values (v_person.id, 'referral', true);
    v_consent := true;
  end if;
  if v_consent is distinct from true then raise exception 'referral_consent'; end if;
  select (value ->> 'sla_days')::int into v_days from public.config_versions where key = 'referral' and status = 'active';
  insert into public.referrals (centre_code, person_id, person_ref, person_name, request_id, department, scheme, need, channel, sla_days, due_at)
  values (v_person.centre_code, v_person.id, v_person.ref, v_person.name_en, v_request.id, p ->> 'department', btrim(p ->> 'scheme'),
    btrim(p ->> 'need'), coalesce(nullif(p ->> 'channel', ''), 'portal'), v_days, now() + make_interval(days => v_days))
  returning * into r;
  if v_request.id is not null then update public.service_requests set status = 'referred', response = r.ref where id = v_request.id; end if;
  perform public.referral_event(r.id, 'created', r.scheme);
  return jsonb_build_object('id', r.id, 'ref', r.ref);
end $$;

create function public.department_action(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.referrals; v_action text := p ->> 'action_taken'; v_note text := btrim(coalesce(p ->> 'note', ''));
begin
  perform public.require_role('department');
  r := public.actionable_referral((p ->> 'referral_id')::uuid);
  if v_action = 'acknowledge' then
    if r.status <> 'submitted' then raise exception 'wrong_stage'; end if;
    if length(btrim(coalesce(p ->> 'ack_reference', ''))) < 3 then raise exception 'missing_fields:ack_reference'; end if;
    update public.referrals set status = 'acknowledged', ack_reference = btrim(p ->> 'ack_reference'), acknowledged_at = now() where id = r.id;
    perform public.referral_event(r.id, 'acknowledged', btrim(p ->> 'ack_reference'));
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

create function public.resubmit_referral(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.referrals; v_note text := btrim(coalesce(p ->> 'note', ''));
begin
  perform public.require_role('facilitation');
  r := public.actionable_referral((p ->> 'referral_id')::uuid);
  if r.status <> 'returned' then raise exception 'wrong_stage'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  update public.referrals set status = 'submitted', resubmission = v_note,
    paused_total = paused_total + (now() - paused_at), due_at = due_at + (now() - paused_at), paused_at = null where id = r.id;
  perform public.referral_event(r.id, 'resubmitted', v_note);
  return '{}';
end $$;

create function public.record_manual_route(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.referrals; v_ack text := nullif(btrim(p ->> 'ack_reference'), '');
begin
  perform public.require_role('facilitation');
  r := public.actionable_referral((p ->> 'referral_id')::uuid);
  if r.status not in ('submitted', 'acknowledged') then raise exception 'wrong_stage'; end if;
  if length(btrim(coalesce(p ->> 'dispatch_reference', ''))) < 3 then raise exception 'missing_fields:dispatch_reference'; end if;
  if p ->> 'dispatch_method' not in ('hand', 'post', 'email') or p ->> 'dispatch_method' is null then raise exception 'invalid_value'; end if;
  -- The service clock keeps running from its original start.
  update public.referrals set channel = 'manual', dispatch_method = p ->> 'dispatch_method', dispatch_reference = btrim(p ->> 'dispatch_reference'),
    ack_reference = coalesce(v_ack, ack_reference), status = case when v_ack is not null then 'acknowledged' else status end,
    acknowledged_at = case when v_ack is not null and acknowledged_at is null then now() else acknowledged_at end where id = r.id;
  perform public.referral_event(r.id, 'manual_dispatch', btrim(p ->> 'dispatch_reference') || coalesce(' · ' || v_ack, ''));
  return '{}';
end $$;

create function public.escalate_referral(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.referrals; v_note text := btrim(coalesce(p ->> 'note', ''));
begin
  perform public.require_role('facilitation', 'supervisor');
  r := public.actionable_referral((p ->> 'referral_id')::uuid);
  if r.status = 'closed' then raise exception 'wrong_stage'; end if;
  if r.escalated_at is not null then raise exception 'already_decided'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  update public.referrals set escalated_at = now(), escalation_reason = v_note, follow_up_owner = null, follow_up_note = null where id = r.id;
  perform public.referral_event(r.id, 'escalated', v_note);
  return '{}';
end $$;

create function public.assign_follow_up(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.referrals; v_owner text := btrim(coalesce(p ->> 'owner', '')); v_note text := btrim(coalesce(p ->> 'note', ''));
begin
  perform public.require_role('district');
  r := public.actionable_referral((p ->> 'referral_id')::uuid);
  if r.escalated_at is null or r.status = 'closed' then raise exception 'wrong_stage'; end if;
  if length(v_owner) < 2 then raise exception 'missing_fields:owner'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  update public.referrals set follow_up_owner = v_owner, follow_up_note = v_note where id = r.id;
  perform public.referral_event(r.id, 'follow_up', v_owner || ': ' || v_note);
  return '{}';
end $$;

create function public.request_closure(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.referrals; v_evidence text := btrim(coalesce(p ->> 'evidence', ''));
begin
  perform public.require_role('facilitation');
  r := public.actionable_referral((p ->> 'referral_id')::uuid);
  if r.status <> 'decided' then raise exception 'wrong_stage'; end if;
  if length(v_evidence) < 5 then raise exception 'missing_fields:evidence'; end if;
  update public.referrals set status = 'closure_requested', closure_evidence = v_evidence, closure_by = auth.uid() where id = r.id;
  perform public.referral_event(r.id, 'closure_requested', v_evidence);
  return '{}';
end $$;

create function public.verify_closure(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.referrals; choice text := p ->> 'decision'; v_note text := btrim(coalesce(p ->> 'note', ''));
begin
  perform public.require_role('supervisor');
  r := public.actionable_referral((p ->> 'referral_id')::uuid);
  if r.status <> 'closure_requested' then raise exception 'wrong_stage'; end if;
  if choice is null or choice not in ('close', 'return') then raise exception 'invalid_value'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  if r.closure_by = auth.uid() then raise exception 'own_record'; end if;
  if choice = 'close' then
    update public.referrals set status = 'closed', closed_at = now() where id = r.id;
    update public.service_requests set status = 'closed' where id = r.request_id;
  else
    update public.referrals set status = 'decided' where id = r.id;
  end if;
  perform public.referral_event(r.id, case when choice = 'close' then 'closed' else 'closure_returned' end, v_note);
  return '{}';
end $$;

create function public.reopen_referral(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.referrals; v_note text := btrim(coalesce(p ->> 'note', ''));
begin
  perform public.require_role('supervisor');
  r := public.actionable_referral((p ->> 'referral_id')::uuid);
  if r.status <> 'closed' then raise exception 'wrong_stage'; end if;
  if length(v_note) < 5 then raise exception 'reason_required'; end if;
  update public.referrals set status = 'submitted', clock_start = now(), paused_total = '0', paused_at = null,
    due_at = now() + make_interval(days => sla_days), closed_at = null, decided_at = null, escalated_at = null where id = r.id;
  update public.service_requests set status = 'referred' where id = r.request_id;
  perform public.referral_event(r.id, 'reopened', v_note);
  return '{}';
end $$;

create function public.propose_referral_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_days int := (p ->> 'sla_days')::int; v_name text; v_version int;
begin
  perform public.require_role('admin');
  if v_days is null or v_days not between 1 and 90 then raise exception 'invalid_value'; end if;
  perform pg_advisory_xact_lock(hashtext('config:referral'));
  if exists (select 1 from public.config_versions where key = 'referral' and status = 'draft') then raise exception 'draft_pending'; end if;
  select max(version) + 1 into v_version from public.config_versions where key = 'referral';
  select name_en into v_name from public.profiles where id = auth.uid();
  insert into public.config_versions (key, version, value, created_by, created_by_name)
  values ('referral', v_version, jsonb_build_object('sla_days', v_days, 'required', '[]'::jsonb), auth.uid(), v_name);
  perform public.note('config.proposed', null, jsonb_build_object('key', 'referral', 'version', v_version));
  return '{}';
end $$;

-- An approved clock rule recalculates the due date of every referral still awaiting a decision.
create function public.apply_clock_rule() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare v_days int := (new.value ->> 'sla_days')::int; r record;
begin
  for r in select id, sla_days from public.referrals where status in ('submitted', 'acknowledged', 'returned') and sla_days <> v_days for update loop
    update public.referrals set sla_days = v_days, due_at = clock_start + make_interval(days => v_days) + paused_total where id = r.id;
    perform public.referral_event(r.id, 'clock_recalculated', r.sla_days || ' → ' || v_days);
  end loop;
  return new;
end $$;
create trigger clock_rule after update of status on public.config_versions
  for each row when (new.key = 'referral' and new.status = 'active' and old.status = 'draft') execute function public.apply_clock_rule();

-- Reads -----------------------------------------------------------------------------------
create function public.referral_json(r public.referrals) returns jsonb
  language sql stable set search_path = '' as $$
  select to_jsonb(r) - 'closure_by' - 'paused_total' || jsonb_build_object(
    'overdue', r.status in ('submitted', 'acknowledged') and now() > r.due_at,
    'days_left', ceil(extract(epoch from r.due_at - coalesce(r.paused_at, r.decided_at, now())) / 86400)::int,
    'age_days', floor(extract(epoch from coalesce(r.closed_at, now()) - r.created_at) / 86400)::int) $$;

create function public.list_referrals(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(public.referral_json(r) order by (r.status = 'closed'), r.due_at), '[]') from public.referrals r $$;

create function public.get_referral(p jsonb) returns jsonb
  language sql stable set search_path = '' as $$
  select public.referral_json(r) || jsonb_build_object('events',
    (select coalesce(jsonb_agg(to_jsonb(e) order by e.id desc), '[]') from public.referral_events e where e.referral_id = r.id))
  from public.referrals r where r.id = (p ->> 'id')::uuid $$;

create function public.list_requests(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(q) || jsonb_build_object('name_en', x.name_en, 'name_te', x.name_te, 'person_ref', x.ref) order by (q.status <> 'open'), q.created_at desc), '[]')
  from public.service_requests q left join public.persons x on x.id = q.person_id $$;

create function public.list_plan(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(i) || jsonb_build_object('name_en', x.name_en, 'name_te', x.name_te) order by i.follow_up), '[]')
  from public.plan_items i join public.persons x on x.id = i.person_id where i.status = 'open' $$;

-- The caller's own actions; the administrator sees everyone's.
create function public.list_activity(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.id desc), '[]') from (
    select a.id, a.at, a.action, a.detail ->> 'by' as by, a.detail ->> 'role' as role, a.detail ->> 'reason' as reason
    from public.audit_log a where a.actor = auth.uid() or public.my_role() = 'admin' order by a.id desc limit 50) x $$;

create function public.list_accounts(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('role', role, 'name_en', name_en, 'name_te', name_te, 'centre', centre_code, 'active', active) order by role), '[]')
  from public.profiles $$;

do $$
declare f text;
begin
  foreach f in array array['submit_service_request', 'create_referral', 'department_action', 'resubmit_referral', 'record_manual_route',
    'escalate_referral', 'assign_follow_up', 'request_closure', 'verify_closure', 'reopen_referral', 'propose_referral_config',
    'list_referrals', 'get_referral', 'list_requests', 'list_plan', 'list_activity', 'list_accounts', 'my_district', 'my_department', 'my_person'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
  foreach f in array array['referral_event', 'actionable_referral', 'apply_clock_rule'] loop
    execute format('revoke execute on function public.%I from public, anon, authenticated', f);
  end loop;
end $$;
revoke execute on function public.referral_json(public.referrals) from public, anon;
grant execute on function public.referral_json(public.referrals) to authenticated;
