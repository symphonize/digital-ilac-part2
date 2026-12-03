-- At the Board's request there is one approval: the Centre supervisor decides every Form XXVII application, whether
-- the Registration officer or the Assistant Labour Officer entered it. Approval issues the BOCW number and accepts
-- the worker's ILAC registration. (The Labour Department's portal has the Assistant Labour Officer decide.)

do $$
declare f text; def text; changed text;
begin
  select pg_get_functiondef(p.oid) into def from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'decide_bocw';
  changed := replace(def, 'require_role(''alo'')', 'require_role(''supervisor'')');
  if changed is null or changed = def then raise exception 'role check not found in decide_bocw'; end if;
  execute changed;
  -- The supervisor reads the applications and their uploads.
  foreach f in array array['list_bocw', 'get_bocw', 'get_bocw_file'] loop
    select pg_get_functiondef(p.oid) into def from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = f;
    changed := replace(def, 'require_role(''registration'', ''alo''', 'require_role(''registration'', ''alo'', ''supervisor''');
    if changed is null or changed = def then raise exception 'role check not found in %', f; end if;
    execute changed;
  end loop;
end $$;

alter function public.decide_bocw(jsonb) rename to decide_bocw_application;
create function public.decide_bocw(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb := public.decide_bocw_application(p); v_person uuid;
begin
  if p ->> 'decision' <> 'approved' then return result; end if;
  select person_id into v_person from public.bocw_applications where id = (p ->> 'application_id')::uuid;
  if exists (select 1 from public.duplicate_cases where person_id = v_person and status = 'open') then raise exception 'duplicate_open'; end if;
  update public.persons set status = 'verified', la01 = la01 || jsonb_build_object('verified', public.la01_signature())
  where id = v_person and status in ('provisional', 'review');
  if found then perform public.note('person.verified', v_person); end if;
  return result;
end $$;

-- The extra registration fields the Administrator sets are asked for on Form XXVII too.
alter function public.submit_bocw(jsonb) rename to submit_bocw_registration;
create function public.submit_bocw(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_new boolean := coalesce(p ->> 'id', '') = '' and coalesce(p ->> 'person_id', '') = '';
  v_out jsonb; e jsonb; v_val text; v_extra jsonb := '{}';
begin
  perform public.require_role('registration', 'alo');
  if v_new then
    for e in select * from jsonb_array_elements(coalesce((select value -> 'extra' from public.config_versions where key = 'intake' and status = 'active'), '[]')) loop
      v_val := btrim(coalesce(p ->> ('extra_' || (e ->> 'key')), ''));
      if v_val = '' and (e ->> 'required')::boolean then raise exception 'missing_fields:%', e ->> 'label_en'; end if;
      if v_val <> '' then v_extra := v_extra || jsonb_build_object(e ->> 'key', left(v_val, 200)); end if;
    end loop;
  end if;
  v_out := public.submit_bocw_registration((select coalesce(jsonb_object_agg(key, value), '{}') from jsonb_each(p) where key not like 'extra\_%'));
  if v_extra <> '{}' then
    update public.persons set extra = v_extra where id = (select person_id from public.bocw_applications where id = (v_out ->> 'id')::uuid);
  end if;
  return v_out;
end $$;

do $$
declare f text;
begin
  foreach f in array array['decide_bocw_application', 'submit_bocw_registration'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon, authenticated', f);
  end loop;
  foreach f in array array['decide_bocw', 'submit_bocw'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon', f);
    execute format('grant execute on function public.%I(jsonb) to authenticated', f);
  end loop;
end $$;
