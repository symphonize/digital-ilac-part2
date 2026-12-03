-- Form LA-01 (RFP Annexure F): Worker and Family Registration and Service Request. The Registration officer and the
-- Assistant Labour Officer prepare it in the same way, the worker gets a Worker ID in provisional state, and the
-- Centre supervisor verifies and accepts it. A BOCW application (Form XXVII) for a new worker follows the same path;
-- its decision stays with the Assistant Labour Officer.

alter table public.persons add column la01 jsonb not null default '{}';
alter table public.household_members add column service_requested text check (length(service_requested) <= 200),
  add column next_action text check (length(next_action) <= 300);

-- 1. The Assistant Labour Officer may do what the registration desk does with a worker's record --------
do $$
declare f text; def text; changed text;
begin
  foreach f in array array['register_person', 'register_person_core', 'add_member', 'set_document', 'attach_document',
      'get_document_file', 'save_baseline', 'add_plan_item', 'complete_plan_item'] loop
    select pg_get_functiondef(p.oid) into def from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = f;
    changed := replace(def, 'require_role(''registration'', ''supervisor''', 'require_role(''registration'', ''alo'', ''supervisor''');
    if changed is null or changed = def then raise exception 'role check not found in %', f; end if;
    execute changed;
  end loop;
end $$;

create policy persons_alo on public.persons for select to authenticated
  using (public.my_role()::text = 'alo' and centre_code = public.my_centre());
create policy config_alo on public.config_versions for select to authenticated using (public.my_role()::text = 'alo');
do $$
declare t text;
begin
  foreach t in array array['duplicate_cases', 'correction_requests', 'payments'] loop
    execute format('create policy %I on public.%I for select to authenticated using (public.my_role()::text = ''alo'' and exists (select 1 from public.persons p where p.id = person_id))', t || '_alo', t);
  end loop;
end $$;

-- 2. The LA-01 particulars ----------------------------------------------------------------------------
create function public.la01_from(p jsonb) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'preferred_language', nullif(btrim(p ->> 'preferred_language'), ''),
    'service_needs', left(nullif(btrim(p ->> 'service_needs'), ''), 500),
    'assistance', left(nullif(btrim(p ->> 'assistance'), ''), 300),
    'notice_ref', left(nullif(btrim(p ->> 'notice_ref'), ''), 60),
    'notice_date', nullif(p ->> 'notice_date', '')::date,
    'lawful_basis', left(nullif(btrim(p ->> 'lawful_basis'), ''), 120),
    'missing', left(nullif(btrim(p ->> 'missing'), ''), 300),
    'next_action', left(nullif(btrim(p ->> 'next_action'), ''), 300),
    'review_date', nullif(p ->> 'review_date', '')::date,
    'acknowledged_by', left(nullif(btrim(p ->> 'acknowledged_by'), ''), 120),
    'relationship', left(nullif(btrim(p ->> 'relationship'), ''), 120))) $$;

create function public.la01_signature() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', name_en, 'role', role, 'at', now()) from public.profiles where id = auth.uid() $$;

alter function public.register_person(jsonb) rename to register_person_desk;
create function public.register_person(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.register_person_desk(p);
begin
  -- A repeated submission keeps the first signature.
  update public.persons set la01 = public.la01_from(p) || jsonb_build_object('prepared', public.la01_signature())
  where id = (result ->> 'id')::uuid and not la01 ? 'prepared';
  return result;
end $$;

-- Completing the form later, until the supervisor has accepted it.
create function public.save_la01(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons;
begin
  perform public.require_role('registration', 'alo', 'supervisor');
  r := public.editable_person((p ->> 'person_id')::uuid);
  if r.status = 'verified' then raise exception 'wrong_stage'; end if;
  update public.persons set la01 = jsonb_strip_nulls(jsonb_build_object('prepared', coalesce(r.la01 -> 'prepared', public.la01_signature()))) || public.la01_from(p)
  where id = r.id;
  perform public.note('person.la01_saved', r.id);
  return '{}';
end $$;

alter function public.add_member(jsonb) rename to add_member_desk;
create function public.add_member(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.add_member_desk(p);
begin
  update public.household_members set service_requested = nullif(btrim(p ->> 'service_requested'), ''), next_action = nullif(btrim(p ->> 'next_action'), '')
  where id = (select m.id from public.household_members m where m.person_id = (p ->> 'person_id')::uuid order by m.ref desc limit 1);
  return result;
end $$;

-- 3. The Centre supervisor's acceptance is recorded on the form ----------------------------------------
alter function public.verify_person(jsonb) rename to verify_person_checks;
create function public.verify_person(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.verify_person_checks(p);
begin
  update public.persons set la01 = la01 || jsonb_build_object('verified', public.la01_signature()) where id = (p ->> 'person_id')::uuid;
  return result;
end $$;

-- 4. A new worker entered on Form XXVII is registered with ILAC in the same way -------------------------
-- What the desk registration does and the form did not: document list, consent, family, duplicate search.
create function public.complete_bocw_person(p_person uuid, p_family jsonb) returns void
  language plpgsql security definer set search_path = public, extensions as $$
declare r public.persons; cfg jsonb; m record; found int := 0;
begin
  select * into r from persons where id = p_person;
  insert into documents (person_id, kind, status)
  select r.id, k, case when k = 'photo' then 'received' else 'pending' end from unnest(array['photo', 'identity', 'address', 'bocw_card']) k
  on conflict (person_id, kind) do nothing;
  insert into consents (person_id, purpose, given)
  select r.id, 'registration', true where not exists (select 1 from consents c where c.person_id = r.id and c.purpose = 'registration');
  insert into household_members (person_id, name, relation, dob)
  select r.id, btrim(x ->> 'name'),
    case when x ->> 'relation' in ('spouse', 'son', 'daughter') then x ->> 'relation'
         when x ->> 'relation' in ('father', 'mother') then 'parent'
         when x ->> 'relation' in ('brother', 'sister') then 'sibling' else 'other' end,
    nullif(x ->> 'dob', '')::date
  from jsonb_array_elements(coalesce(p_family, '[]')) x
  where not exists (select 1 from household_members h where h.person_id = r.id);
  select value into cfg from config_versions where key = 'intake' and status = 'active';
  for m in
    select o.id,
      round(similarity(lower(o.name_en), lower(r.name_en)) * 40)::int
        + case when o.mobile = r.mobile then 35 else 0 end
        + case when o.dob = r.dob then 25 else 0 end as score,
      array_remove(array[
        case when similarity(lower(o.name_en), lower(r.name_en)) >= 0.4 then 'name' end,
        case when o.mobile = r.mobile then 'mobile' end,
        case when o.dob = r.dob then 'dob' end], null) as reasons
    from persons o
    where o.centre_code = r.centre_code and o.id <> r.id and o.status <> 'linked'
  loop
    if m.score >= (cfg ->> 'duplicate_threshold')::int then
      insert into duplicate_cases (person_id, match_id, score, reasons) values (r.id, m.id, m.score, m.reasons);
      found := found + 1;
    end if;
  end loop;
  if found > 0 then update persons set status = 'review' where id = r.id and status = 'provisional'; end if;
end $$;

alter function public.submit_bocw(jsonb) rename to submit_bocw_application;
create function public.submit_bocw(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_new boolean := coalesce(p ->> 'id', '') = '' and coalesce(p ->> 'person_id', '') = '';
  v_out jsonb := public.submit_bocw_application(p); v_person uuid;
begin
  if not v_new then return v_out; end if;
  select person_id into v_person from public.bocw_applications where id = (v_out ->> 'id')::uuid;
  update public.persons set created_by = auth.uid(),
    la01 = jsonb_build_object('service_needs', 'BOCW registration (Form XXVII)', 'lawful_basis', 'Declaration on Form XXVII',
      'notice_date', current_date, 'prepared', public.la01_signature())
  where id = v_person;
  perform public.complete_bocw_person(v_person, nullif(p ->> 'family', '')::jsonb);
  if coalesce(p ->> 'file_photo', '') <> '' then perform public.store_document_file(v_person, 'photo', p ->> 'file_photo', p ->> 'name_photo', 'upload'); end if;
  return v_out;
end $$;

-- 5. Every worker record shows its Board application --------------------------------------------------
create function public.bocw_latest(p_person uuid) returns jsonb
  language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', a.id, 'worker_no', a.worker_no, 'reg_no', a.reg_no, 'status', a.status, 'kind', a.kind)
  from public.bocw_applications a join public.persons x on x.id = a.person_id
  where a.person_id = p_person and a.status <> 'deleted'
    and (x.user_id = auth.uid() or (x.centre_code = public.my_centre() and public.my_role()::text in ('registration', 'alo', 'supervisor', 'counsellor')))
  order by a.created_at desc limit 1 $$;

create or replace function public.list_persons(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) - 'ord' order by x.ord), '[]') from (
    select id, ref, name_en, name_te, mobile, occupation, status, created_at, bocw_number, bocw_status, bocw_valid_until,
      public.bocw_latest(id) as bocw_app,
      row_number() over (order by case when p ->> 'sort' = 'name' then lower(name_en) end, created_at desc) as ord
    from public.persons
    where status <> 'linked' and (coalesce(btrim(p ->> 'q'), '') = ''
       or strpos(lower(concat_ws(' ', name_en, ref, mobile, bocw_number, occupation, public.bocw_latest(id) ->> 'worker_no')), lower(btrim(p ->> 'q'))) > 0)
    order by ord limit 100) x $$;

alter function public.get_person(jsonb) rename to get_person_record;
create function public.get_person(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select r || jsonb_build_object('bocw_app', public.bocw_latest((r -> 'person' ->> 'id')::uuid)) from public.get_person_record(p) r $$;

-- 6. Records made before this change ------------------------------------------------------------------
update public.persons x set la01 = jsonb_strip_nulls(jsonb_build_object(
  'prepared', (select jsonb_build_object('name', a.detail ->> 'by', 'role', a.detail ->> 'role', 'at', a.at) from public.audit_log a
    where a.detail ->> 'person_id' = x.id::text and a.action in ('person.registered', 'bocw.submitted') order by a.id limit 1),
  'verified', (select jsonb_build_object('name', a.detail ->> 'by', 'role', a.detail ->> 'role', 'at', a.at) from public.audit_log a
    where a.detail ->> 'person_id' = x.id::text and a.action = 'person.verified' order by a.id desc limit 1)));
-- Workers first entered on Form XXVII had no document list, so the supervisor could not accept them.
insert into public.documents (person_id, kind, status)
select x.id, k, 'pending' from public.persons x cross join unnest(array['photo', 'identity', 'address', 'bocw_card']) k
where exists (select 1 from public.bocw_applications a where a.person_id = x.id)
  and not exists (select 1 from public.documents d where d.person_id = x.id)
on conflict (person_id, kind) do nothing;

do $$
declare f text;
begin
  foreach f in array array['register_person_desk', 'add_member_desk', 'verify_person_checks', 'submit_bocw_application'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon, authenticated', f);
  end loop;
  execute 'revoke execute on function public.la01_signature(), public.complete_bocw_person(uuid, jsonb) from public, anon, authenticated';
  execute 'revoke execute on function public.la01_from(jsonb) from public, anon, authenticated';
  execute 'revoke execute on function public.bocw_latest(uuid) from public, anon';
  execute 'grant execute on function public.bocw_latest(uuid) to authenticated';
  foreach f in array array['register_person', 'add_member', 'verify_person', 'submit_bocw', 'save_la01', 'get_person'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon', f);
    execute format('grant execute on function public.%I(jsonb) to authenticated', f);
  end loop;
end $$;
