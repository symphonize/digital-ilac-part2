-- Record explicit DPDP & Aadhaar consent for Form XXVII (with Aadhaar) registrations
-- alongside the existing Provisional Intake (LA-01) consent persistence.

create or replace function public.submit_bocw_registration(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare
  v_new boolean := coalesce(p ->> 'id', '') = '' and coalesce(p ->> 'person_id', '') = '';
  v_out jsonb;
  v_person uuid;
begin
  perform public.require_role('registration', 'alo');
  if p ? 'consent_registration' and p ->> 'consent_registration' is distinct from 'true' then
    raise exception 'consent_required';
  end if;

  v_out := public.submit_bocw_application(p - 'consent_registration' - 'consent_notices');
  if not v_new then
    return v_out;
  end if;

  select person_id into v_person
  from public.bocw_applications
  where id = (v_out ->> 'id')::uuid;

  update public.persons
  set created_by = auth.uid(),
      la01 = jsonb_build_object(
        'service_needs', 'BOCW registration (Form XXVII)',
        'lawful_basis', 'DPDP Act s.6 & Form XXVII consent',
        'notice_date', current_date,
        'prepared', public.la01_signature()
      )
  where id = v_person;

  perform public.complete_bocw_person(v_person, nullif(p ->> 'family', '')::jsonb);

  insert into public.consents (person_id, purpose, given)
  select v_person, 'notices', coalesce(p ->> 'consent_notices' = 'true', false)
  where not exists (
    select 1 from public.consents c where c.person_id = v_person and c.purpose = 'notices'
  );

  if coalesce(p ->> 'file_photo', '') <> '' then
    perform public.store_document_file(v_person, 'photo', p ->> 'file_photo', p ->> 'name_photo', 'upload');
  end if;

  return v_out;
end $$;

