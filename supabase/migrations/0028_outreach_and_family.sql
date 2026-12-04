-- Offline outreach registration checked for duplicates when it reaches the server; family members with their study
-- details and documents added by the registration officer; the request an officer can open.

-- 1. Who may close a counselling case (repeats the end of 0027, for databases that ran it before this part existed) --
create or replace function public.may_close() returns boolean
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

create or replace function public.closable_cases(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('counsellor', 'supervisor');
  if not public.may_close() then return '[]'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'ref', c.ref, 'member_ref', c.member_ref, 'planned_at', c.planned_at) order by c.ref), '[]')
    from public.counselling_cases c where c.status = 'open' and c.centre_code = public.my_centre());
end $$;

create or replace function public.propose_closure_config(p jsonb) returns jsonb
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

-- 2. What a family member is studying, and where ----------------------------------------------------------
alter table public.household_members add column study jsonb not null default '{}';

create function public.study_from(p jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(key, left(btrim(value), 150)), '{}') from jsonb_each_text(p)
  where key in ('study_status', 'study_institution', 'study_type', 'study_place', 'study_year', 'study_medium', 'study_roll') and btrim(value) <> '' $$;

alter function public.add_member(jsonb) rename to add_member_plain;
create function public.add_member(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  perform public.add_member_plain(p);
  -- The person's record is locked by the step above, so the newest reference is the member just added.
  select m.id into v_id from public.household_members m where m.person_id = (p ->> 'person_id')::uuid order by m.ref desc limit 1;
  update public.household_members set study = public.study_from(p) where id = v_id;
  return jsonb_build_object('id', v_id);
end $$;

-- A member of a household at the officer's own centre.
create function public.desk_member(p_id uuid) returns public.household_members
  language plpgsql security definer set search_path = '' as $$
declare m public.household_members;
begin
  perform public.require_role('registration', 'alo');
  select h.* into m from public.household_members h join public.persons w on w.id = h.person_id where h.id = p_id and w.centre_code = public.my_centre();
  if m.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return m;
end $$;

create function public.update_member(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare m public.household_members;
begin
  m := public.desk_member(nullif(p ->> 'member_id', '')::uuid);
  perform public.editable_person(m.person_id);
  update public.household_members set education = nullif(btrim(p ->> 'education'), ''), occupation = nullif(btrim(p ->> 'occupation'), ''),
    needs = nullif(btrim(p ->> 'needs'), ''), study = public.study_from(p) where id = m.id;
  perform public.note('household.member_updated', m.person_id);
  return jsonb_build_object('id', m.id);
end $$;

-- Documents belong to the family record: the registration officer adds them, the counsellor only reads them.
create or replace function public.own_dependent(p_id uuid) returns public.household_members
  language plpgsql security definer set search_path = '' as $$
declare m public.household_members;
begin
  perform public.require_role('registration', 'counsellor', 'alo');
  select h.* into m from public.household_members h join public.persons w on w.id = h.person_id where h.id = p_id and w.centre_code = public.my_centre();
  if m.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return m;
end $$;

alter function public.add_counselling_file(jsonb) rename to add_member_file;
create function public.add_counselling_file(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_role('registration', 'alo');
  return public.add_member_file(p);
end $$;

alter function public.dependent_history(jsonb) rename to dependent_history_cases;
create function public.dependent_history(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare m public.household_members;
begin
  m := public.own_dependent(nullif(p ->> 'member_id', '')::uuid);
  return public.dependent_history_cases(p) || jsonb_build_object('person_id', m.person_id, 'name', m.name, 'ref', m.ref, 'study', m.study, 'occupation', m.occupation);
end $$;

-- 3. The request as the officer follows it: no concern, advice or assessment -----------------------------
create or replace function public.list_counselling_requests(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('registration');
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.ref desc), '[]') from (
    select c.id, c.ref, c.member_id, c.member_name, c.member_ref, c.worker_ref, c.counsellor_name, c.status, c.opened_at,
      n.id as appointment_id, n.starts_at as next_session, n.venue, n.mentor,
      (select count(*) from public.appointments a where a.case_id = c.id and a.status = 'attended') as attended,
      (select count(*) from public.appointments a where a.case_id = c.id and a.status = 'missed') as missed
    from public.counselling_cases c
    left join lateral (select * from public.appointments a where a.case_id = c.id and a.status = 'scheduled' order by a.starts_at limit 1) n on true
    where c.centre_code = public.my_centre() limit 100) x);
end $$;

-- 4. Outreach registration filled in without a connection ------------------------------------------------
create table public.outreach_entries (
  id uuid primary key,
  centre_code text not null references public.centres (code),
  person_id uuid not null references public.persons (id),
  aadhaar_masked text not null,
  result text not null check (result in ('clear', 'duplicate', 'other_centre')),
  other_centre text,
  captured_at timestamptz not null,
  received_at timestamptz not null default now(),
  by_name text
);
alter table public.outreach_entries enable row level security;
revoke all on public.outreach_entries from anon, authenticated;
grant select, insert on public.outreach_entries to service_role;

-- Runs when the device sends the entry: the register is searched then, and a match is held for review.
create function public.submit_outreach(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := (p ->> 'id')::uuid; v_aadhaar text := regexp_replace(coalesce(p ->> 'aadhaar', ''), '\s', '', 'g');
  e public.outreach_entries; r public.persons; v_out jsonb; v_mark text; v_holder uuid; v_other text; v_result text; m jsonb;
begin
  perform public.require_role('registration', 'alo');
  if v_id is null then raise exception 'invalid_value'; end if;
  select * into e from public.outreach_entries where id = v_id;
  if e.id is not null then
    select * into r from public.persons where id = e.person_id;
    return jsonb_build_object('ref', r.ref, 'person_id', r.id, 'status', case when e.result = 'clear' then 'recorded' else 'conflict' end, 'repeat', true);
  end if;
  if v_aadhaar !~ '^[0-9]{12}$' then raise exception 'invalid_aadhaar'; end if;
  if coalesce(p ->> 'mobile', '') !~ '^[6-9][0-9]{9}$' then raise exception 'missing_fields:mobile'; end if;

  v_out := public.register_person(jsonb_build_object('request_id', v_id, 'source', 'outreach', 'consent_registration', p ->> 'consent',
    'name_en', p ->> 'name_en', 'gender', p ->> 'gender', 'dob', p ->> 'dob', 'mobile', p ->> 'mobile', 'occupation', p ->> 'occupation',
    'experience_years', p ->> 'experience_years', 'address', concat_ws(', ', nullif(btrim(p ->> 'door'), ''), nullif(btrim(p ->> 'village'), ''), nullif(btrim(p ->> 'mandal'), ''))));
  select * into r from public.persons where id = (v_out ->> 'id')::uuid;

  for m in select x from jsonb_array_elements(coalesce(nullif(p ->> 'family', ''), '[]')::jsonb) x loop
    insert into public.household_members (person_id, name, relation, dob, education, study)
    values (r.id, btrim(m ->> 'name'), m ->> 'relation', nullif(m ->> 'dob', '')::date, nullif(btrim(m ->> 'education'), ''), public.study_from(m));
  end loop;

  v_mark := public.bocw_mark(v_aadhaar);
  v_holder := public.aadhaar_holder(v_mark);
  v_result := case when (v_out ->> 'matches')::int > 0 then 'duplicate' else 'clear' end;
  if v_holder is not null and v_holder <> r.id then
    select c.name_en into v_other from public.persons x join public.centres c on c.code = x.centre_code where x.id = v_holder and x.centre_code <> r.centre_code;
    if v_other is null then
      insert into public.duplicate_cases (person_id, match_id, score, reasons) values (r.id, v_holder, 100, array['aadhaar'])
      on conflict (person_id, match_id) do update set score = 100, reasons = array_prepend('aadhaar', public.duplicate_cases.reasons);
      v_result := 'duplicate';
    else
      v_result := 'other_centre';
    end if;
    update public.persons set status = 'review' where id = r.id;
  else
    insert into public.bocw_aadhaar (person_id, mark, masked, by_name) values (r.id, v_mark, public.bocw_masked(v_aadhaar), public.my_name())
    on conflict do nothing;
  end if;

  insert into public.outreach_entries (id, centre_code, person_id, aadhaar_masked, result, other_centre, captured_at, by_name)
  values (v_id, r.centre_code, r.id, public.bocw_masked(v_aadhaar), v_result, v_other, coalesce(nullif(p ->> 'captured_at', '')::timestamptz, now()), public.my_name());
  perform public.note('outreach.received', r.id, jsonb_build_object('reason', v_result));
  return jsonb_build_object('ref', r.ref, 'person_id', r.id, 'status', case when v_result = 'clear' then 'recorded' else 'conflict' end, 'repeat', false);
end $$;

-- The officer may say why a held record is a different person; the Centre supervisor still decides.
create function public.note_duplicate(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_reason text := btrim(coalesce(p ->> 'reason', '')); v_person uuid;
begin
  perform public.require_role('registration', 'alo');
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  update public.duplicate_cases d set officer_reason = left(v_reason, 300) from public.persons x
    where d.id = (p ->> 'case_id')::bigint and d.status = 'open' and x.id = d.person_id and x.centre_code = public.my_centre()
    returning d.person_id into v_person;
  if v_person is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  perform public.note('duplicate.officer_note', v_person);
  return '{}';
end $$;

-- The number beside Duplicate review in the menu.
create function public.open_duplicates(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('registration', 'supervisor');
  return jsonb_build_object('count', (select count(*) from public.duplicate_cases d join public.persons x on x.id = d.person_id where d.status = 'open' and x.centre_code = public.my_centre())
    + (select count(*) from public.outreach_entries o join public.persons x on x.id = o.person_id where o.result = 'other_centre' and x.status = 'review' and o.centre_code = public.my_centre()));
end $$;

alter function public.list_duplicate_notes(jsonb) rename to list_duplicate_reasons;
create function public.list_duplicate_notes(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  return public.list_duplicate_reasons(p) || jsonb_build_object('elsewhere', (select coalesce(jsonb_agg(jsonb_build_object('ref', x.ref, 'name', x.name_en, 'aadhaar', o.aadhaar_masked, 'centre', o.other_centre, 'at', o.received_at) order by o.received_at desc), '[]')
    from public.outreach_entries o join public.persons x on x.id = o.person_id where o.result = 'other_centre' and x.status = 'review' and o.centre_code = public.my_centre()));
end $$;

do $$
declare f text;
begin
  foreach f in array array['add_member_plain', 'add_member_file', 'dependent_history_cases', 'list_duplicate_reasons'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon, authenticated', f);
  end loop;
  execute 'revoke execute on function public.may_close(), public.study_from(jsonb), public.desk_member(uuid), public.own_dependent(uuid) from public, anon, authenticated';
  foreach f in array array['close_case', 'closable_cases', 'propose_closure_config', 'add_member', 'update_member', 'add_counselling_file', 'dependent_history',
      'list_counselling_requests', 'submit_outreach', 'note_duplicate', 'open_duplicates', 'list_duplicate_notes'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon', f);
    execute format('grant execute on function public.%I(jsonb) to authenticated', f);
  end loop;
end $$;
