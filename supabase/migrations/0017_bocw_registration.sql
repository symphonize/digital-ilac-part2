-- Construction worker registration with the Board (Form XXVII), as the Labour Department's manuals describe it:
-- new registration, legacy registration and renewal are paid for and submitted, wait at the Assistant Labour
-- Officer, who approves, returns or rejects them; duplicate and inactive records are removed with remarks.
-- Aadhaar and bank account numbers are checked and then kept masked: only the last four digits are stored.

create sequence public.bocw_worker_seq start 13800;
create sequence public.bocw_reg_seq start 5800;

create table public.bocw_applications (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('new', 'legacy', 'renewal')),
  worker_no text not null unique,
  reg_no text,
  person_id uuid not null references public.persons (id),
  centre_code text not null references public.centres (code),
  form jsonb not null,
  years int check (years between 1 and 5),
  amount numeric(8, 2) not null default 0,
  status text not null default 'pending' check (status in ('pending', 'returned', 'approved', 'rejected', 'deleted')),
  reg_date date,
  valid_until date,
  remarks text,
  decided_by_name text,
  decided_at timestamptz,
  submitted_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index bocw_one_open on public.bocw_applications (person_id) where status in ('pending', 'returned');

create table public.bocw_files (
  application_id uuid not null references public.bocw_applications (id) on delete cascade,
  kind text not null check (kind in ('photo', 'signature', 'declaration', 'old_card')),
  content text not null check (length(content) <= 900000),
  mime text not null,
  file_name text not null,
  primary key (application_id, kind)
);

create table public.bocw_payments (
  id bigint generated always as identity primary key,
  application_id uuid not null references public.bocw_applications (id) on delete cascade,
  txn text not null unique,
  amount numeric(8, 2) not null,
  mode text not null check (mode in ('upi', 'card', 'netbanking')),
  status text not null default 'success',
  at timestamptz not null default now()
);

create table public.bocw_removals (
  id bigint generated always as identity primary key,
  person_id uuid not null references public.persons (id),
  reg_no text,
  remarks text not null,
  by_name text,
  at timestamptz not null default now()
);

alter table public.bocw_applications enable row level security;
alter table public.bocw_files enable row level security;
alter table public.bocw_payments enable row level security;
alter table public.bocw_removals enable row level security;
-- Read and written only through the functions below.
revoke all on public.bocw_applications, public.bocw_files, public.bocw_payments, public.bocw_removals from anon, authenticated;
grant select, insert, update on public.bocw_applications, public.bocw_files, public.bocw_payments, public.bocw_removals to service_role;

create function public.bocw_age(p_dob date) returns int language sql immutable set search_path = '' as $$ select extract(year from age(current_date, p_dob))::int $$;
create function public.bocw_masked(p text) returns text language sql immutable set search_path = '' as $$
  select case when p is null or p = '' then p else repeat('X', greatest(length(p) - 4, 0)) || right(p, 4) end $$;
-- A renewal runs to 31 March: the next one after today, plus one year for each further year paid for.
create function public.bocw_year_end(p_years int) returns date language sql stable set search_path = '' as $$
  select (make_date(extract(year from current_date)::int + case when current_date > make_date(extract(year from current_date)::int, 3, 31) then 1 else 0 end, 3, 31)
    + make_interval(years => p_years - 1))::date $$;
create function public.bocw_district(p_centre text) returns text language sql stable security definer set search_path = '' as $$
  select case c.district when 'Guntur' then 'GTR' when 'NTR' then 'NTR' else upper(left(c.district, 3)) end from public.centres c where c.code = p_centre $$;

create function public.bocw_store_file(p_app uuid, p_kind text, p_data text, p_name text) returns void
  language plpgsql security definer set search_path = '' as $$
declare v_mime text := substring(p_data from '^data:([a-z/+.-]+);base64,');
begin
  if v_mime is null or (p_kind in ('photo', 'signature') and v_mime not in ('image/jpeg', 'image/png'))
     or (p_kind = 'declaration' and v_mime <> 'application/pdf')
     or (p_kind = 'old_card' and v_mime not in ('image/jpeg', 'image/png', 'application/pdf')) then raise exception 'invalid_file'; end if;
  if length(p_data) > 900000 then raise exception 'file_too_large'; end if;
  insert into public.bocw_files (application_id, kind, content, mime, file_name)
  values (p_app, p_kind, p_data, v_mime, left(coalesce(nullif(btrim(p_name), ''), p_kind), 200))
  on conflict (application_id, kind) do update set content = excluded.content, mime = excluded.mime, file_name = excluded.file_name;
end $$;

create function public.bocw_pay(p_app uuid, p_amount numeric, p_mode text) returns void
  language plpgsql security definer set search_path = '' as $$
begin
  if p_mode is null or p_mode not in ('upi', 'card', 'netbanking') then raise exception 'missing_fields:payment_mode'; end if;
  -- Order numbers follow the gateway's form: LB and thirteen digits.
  insert into public.bocw_payments (application_id, txn, amount, mode)
  values (p_app, 'LB' || (floor(extract(epoch from clock_timestamp()) * 1000))::bigint::text, p_amount, p_mode);
end $$;

-- New and legacy registration, and resubmission of a returned application ----------------------------
create function public.submit_bocw(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := nullif(p ->> 'id', '')::uuid; old public.bocw_applications; r public.persons;
  v_kind text := coalesce(nullif(p ->> 'kind', ''), 'new'); f jsonb; fam jsonb; m jsonb; missing text[] := '{}'; k text;
  v_dob date := nullif(p ->> 'dob', '')::date; v_age int; v_years int := nullif(p ->> 'years', '')::int; v_amount numeric := 0;
  v_aadhaar text := regexp_replace(coalesce(p ->> 'aadhaar', ''), '\s', '', 'g'); v_account text := regexp_replace(coalesce(p ->> 'account', ''), '\s', '', 'g');
  v_share int := 0; v_nominees int := 0; v_members jsonb := '[]'; v_name text; v_person uuid := nullif(p ->> 'person_id', '')::uuid;
  v_number text; v_valid date; v_regdate date; v_oldreg text := upper(btrim(coalesce(p ->> 'old_reg_id', '')));
begin
  perform public.require_role('registration', 'alo');
  if v_id is not null then
    select * into old from public.bocw_applications where id = v_id and centre_code = public.my_centre() for update;
    if old.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
    if old.status <> 'returned' then raise exception 'wrong_stage'; end if;
    v_kind := old.kind; v_person := old.person_id; v_years := old.years; -- already paid for
  end if;
  if v_kind not in ('new', 'legacy') then raise exception 'invalid_value'; end if;

  foreach k in array array['name', 'father_name', 'gender', 'dob', 'phone', 'religion', 'caste', 'sub_caste', 'marital_status',
      'ifsc', 'account_name', 'state', 'district', 'mandal', 'village', 'pincode', 'trade', 'training', 'work_pincode'] loop
    if btrim(coalesce(p ->> k, '')) = '' then missing := missing || k; end if;
  end loop;
  if v_id is null and v_aadhaar = '' then missing := missing || 'aadhaar'::text; end if;
  if v_id is null and v_account = '' then missing := missing || 'account'::text; end if;
  if cardinality(missing) > 0 then raise exception 'missing_fields:%', array_to_string(missing, ','); end if;

  v_age := public.bocw_age(v_dob);
  if v_kind = 'new' and (v_age < 18 or v_age >= 60) then raise exception 'age_not_eligible'; end if;
  if v_aadhaar <> '' and v_aadhaar !~ '^[0-9]{12}$' then raise exception 'invalid_aadhaar'; end if;
  if (p ->> 'phone') !~ '^[6-9][0-9]{9}$' then raise exception 'invalid_mobile'; end if;
  if (p ->> 'pincode') !~ '^[0-9]{6}$' or (p ->> 'work_pincode') !~ '^[0-9]{6}$' then raise exception 'invalid_pincode'; end if;
  if upper(p ->> 'ifsc') !~ '^[A-Z]{4}0[A-Z0-9]{6}$' then raise exception 'invalid_ifsc'; end if;
  if v_account <> '' and (v_account !~ '^[0-9]{6,18}$' or v_account <> regexp_replace(coalesce(p ->> 'account_again', ''), '\s', '', 'g')) then raise exception 'account_mismatch'; end if;

  fam := coalesce(nullif(p ->> 'family', '')::jsonb, '[]');
  if jsonb_typeof(fam) <> 'array' or jsonb_array_length(fam) not between 1 and 12 then raise exception 'missing_fields:family'; end if;
  for m in select * from jsonb_array_elements(fam) loop
    if btrim(coalesce(m ->> 'name', '')) = '' or btrim(coalesce(m ->> 'relation', '')) = '' or nullif(m ->> 'dob', '') is null
       or (m ->> 'dob')::date > current_date or coalesce(m ->> 'nominee', '') not in ('yes', 'no') then raise exception 'missing_fields:family'; end if;
    if coalesce(m ->> 'aadhaar', '') <> '' and (m ->> 'aadhaar') !~ '^([0-9]{12}|X{8}[0-9]{4})$' then raise exception 'invalid_aadhaar'; end if;
    if m ->> 'nominee' = 'yes' then v_nominees := v_nominees + 1; v_share := v_share + coalesce(nullif(m ->> 'share', '')::int, 0); end if;
    v_members := v_members || jsonb_build_object('name', btrim(m ->> 'name'), 'relation', m ->> 'relation', 'dob', m ->> 'dob',
      'aadhaar', public.bocw_masked(m ->> 'aadhaar'), 'nominee', m ->> 'nominee', 'share', case when m ->> 'nominee' = 'yes' then nullif(m ->> 'share', '')::int end);
  end loop;
  if v_nominees = 0 or v_share <> 100 then raise exception 'nominee_share'; end if;
  if coalesce(p ->> 'declaration_accepted', '') <> 'true' then raise exception 'consent_required'; end if;

  if v_kind = 'new' then
    if v_id is null and (v_years is null or v_years < 1 or v_years > least(5, 60 - v_age)) then raise exception 'invalid_years'; end if;
    v_amount := 50 + 12 * v_years;
  else
    v_regdate := nullif(p ->> 'old_reg_date', '')::date; v_valid := nullif(p ->> 'old_valid_until', '')::date;
    if length(v_oldreg) < 3 or v_regdate is null or v_valid is null then raise exception 'missing_fields:old_reg_id,old_reg_date,old_valid_until'; end if;
    if v_regdate > current_date or v_valid < v_regdate then raise exception 'invalid_date'; end if;
  end if;

  if v_person is null then
    insert into public.persons (centre_code, name_en, gender, dob, mobile, address, occupation, source, status)
    values (public.my_centre(), btrim(p ->> 'name'), p ->> 'gender', v_dob, p ->> 'phone',
      concat_ws(', ', nullif(btrim(p ->> 'door'), ''), btrim(p ->> 'village'), btrim(p ->> 'mandal'), btrim(p ->> 'district')), p ->> 'trade', 'walk_in', 'provisional')
    returning id into v_person;
  end if;
  r := public.editable_person(v_person);
  if v_id is null then
    if exists (select 1 from public.bocw_applications where person_id = r.id and status in ('pending', 'returned')) then raise exception 'already_open'; end if;
    if r.bocw_status = 'registered' and r.bocw_valid_until >= current_date then raise exception 'already_registered'; end if;
  end if;

  f := p - array['id', 'kind', 'person_id', 'aadhaar', 'account', 'account_again', 'family', 'years', 'payment_mode', 'declaration_accepted',
    'file_photo', 'file_signature', 'file_declaration', 'file_old_card', 'name_photo', 'name_signature', 'name_declaration', 'name_old_card'];
  f := f || jsonb_build_object('family', v_members, 'ifsc', upper(p ->> 'ifsc'),
    'aadhaar', case when v_aadhaar <> '' then public.bocw_masked(v_aadhaar) else old.form ->> 'aadhaar' end,
    'account', case when v_account <> '' then public.bocw_masked(v_account) else old.form ->> 'account' end,
    'old_reg_id', nullif(v_oldreg, ''));

  select name_en into v_name from public.profiles where id = auth.uid();
  if v_id is null then
    foreach k in array case when v_kind = 'new' then array['photo', 'signature', 'declaration'] else array['photo', 'signature', 'declaration', 'old_card'] end loop
      if coalesce(p ->> ('file_' || k), '') = '' then raise exception 'missing_fields:file_%', k; end if;
    end loop;
    v_number := 'BOCREG-' || public.bocw_district(public.my_centre()) || '-' || extract(year from current_date)::int || '-' || nextval('public.bocw_worker_seq');
    insert into public.bocw_applications (kind, worker_no, reg_no, person_id, centre_code, form, years, amount, reg_date, valid_until, submitted_by_name)
    values (v_kind, v_number, nullif(case when v_kind = 'legacy' then v_oldreg end, ''), r.id, r.centre_code, f, v_years, v_amount, v_regdate, v_valid, v_name)
    returning id into v_id;
    if v_amount > 0 then perform public.bocw_pay(v_id, v_amount, p ->> 'payment_mode'); end if;
  else
    -- A returned application keeps its number and its payment; only the corrected details are saved.
    update public.bocw_applications set form = f, status = 'pending', remarks = null, decided_by_name = null, decided_at = null, updated_at = now(),
      reg_no = case when kind = 'legacy' then v_oldreg else reg_no end, reg_date = coalesce(v_regdate, reg_date), valid_until = coalesce(v_valid, valid_until)
    where id = v_id;
    v_number := old.worker_no;
  end if;
  foreach k in array array['photo', 'signature', 'declaration', 'old_card'] loop
    if coalesce(p ->> ('file_' || k), '') <> '' then perform public.bocw_store_file(v_id, k, p ->> ('file_' || k), p ->> ('name_' || k)); end if;
  end loop;
  if r.bocw_status = 'not_registered' then update public.persons set bocw_status = 'applied' where id = r.id; end if;
  perform public.note('bocw.submitted', r.id, jsonb_build_object('reason', v_number));
  return jsonb_build_object('id', v_id, 'worker_no', v_number);
end $$;

-- Renewal: only once the registration has expired, ₹12 for each year ------------------------------
create function public.renew_registration(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons; v_years int := nullif(p ->> 'years', '')::int; v_age int; v_id uuid; v_number text; v_prev public.bocw_applications; v_name text;
begin
  perform public.require_role('registration', 'alo');
  r := public.editable_person((p ->> 'person_id')::uuid);
  if r.bocw_number is null or r.bocw_status not in ('registered', 'lapsed') then raise exception 'not_registered_bocw'; end if;
  if r.bocw_valid_until >= current_date then raise exception 'renewal_not_due'; end if;
  if exists (select 1 from public.bocw_applications where person_id = r.id and status in ('pending', 'returned')) then raise exception 'already_open'; end if;
  v_age := coalesce(public.bocw_age(r.dob), 18);
  if v_age >= 60 then raise exception 'age_not_eligible'; end if;
  if v_years is null or v_years < 1 or v_years > least(5, 60 - v_age) then raise exception 'invalid_years'; end if;
  if coalesce(p ->> 'declaration_accepted', '') <> 'true' then raise exception 'consent_required'; end if;
  select * into v_prev from public.bocw_applications where person_id = r.id and status = 'approved' order by decided_at desc limit 1;
  select name_en into v_name from public.profiles where id = auth.uid();
  v_number := 'BOCREG-' || public.bocw_district(r.centre_code) || '-' || extract(year from current_date)::int || '-' || nextval('public.bocw_worker_seq');
  insert into public.bocw_applications (kind, worker_no, reg_no, person_id, centre_code, form, years, amount, reg_date, submitted_by_name)
  values ('renewal', v_number, r.bocw_number, r.id, r.centre_code,
    coalesce(v_prev.form, jsonb_build_object('name', r.name_en, 'phone', r.mobile, 'gender', r.gender, 'dob', r.dob, 'trade', r.occupation, 'door', r.address)),
    v_years, 12 * v_years, v_prev.reg_date, v_name)
  returning id into v_id;
  insert into public.bocw_files (application_id, kind, content, mime, file_name)
  select v_id, kind, content, mime, file_name from public.bocw_files where application_id = v_prev.id;
  perform public.bocw_pay(v_id, 12 * v_years, p ->> 'payment_mode');
  perform public.note('bocw.renewal_submitted', r.id, jsonb_build_object('reason', v_number));
  return jsonb_build_object('id', v_id, 'worker_no', v_number);
end $$;

-- The Assistant Labour Officer decides ------------------------------------------------------------
create function public.decide_bocw(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare a public.bocw_applications; v_choice text := p ->> 'decision'; v_remarks text := btrim(coalesce(p ->> 'remarks', ''));
  v_name text; v_reg text; v_date date; v_valid date;
begin
  perform public.require_role('alo');
  select * into a from public.bocw_applications where id = (p ->> 'application_id')::uuid and centre_code = public.my_centre() for update;
  if a.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if a.status <> 'pending' then raise exception 'already_decided'; end if;
  if v_choice is null or v_choice not in ('approved', 'returned', 'rejected') then raise exception 'invalid_value'; end if;
  if v_choice <> 'approved' and length(v_remarks) < 5 then raise exception 'reason_required'; end if;
  select name_en into v_name from public.profiles where id = auth.uid();
  if v_choice = 'approved' then
    v_reg := coalesce(a.reg_no, 'ALOMGL1/' || public.bocw_district(a.centre_code) || '/' || extract(year from current_date)::int || '/' || nextval('public.bocw_reg_seq'));
    v_date := coalesce(a.reg_date, current_date);
    v_valid := case a.kind when 'new' then (current_date + make_interval(years => a.years))::date when 'renewal' then public.bocw_year_end(a.years) else a.valid_until end;
    update public.bocw_applications set status = 'approved', reg_no = v_reg, reg_date = v_date, valid_until = v_valid, remarks = nullif(v_remarks, ''),
      decided_by_name = v_name, decided_at = now(), updated_at = now() where id = a.id;
    update public.persons set bocw_status = case when v_valid < current_date then 'lapsed' else 'registered' end, bocw_number = v_reg, bocw_valid_until = v_valid where id = a.person_id;
  else
    update public.bocw_applications set status = v_choice, remarks = v_remarks, decided_by_name = v_name, decided_at = now(), updated_at = now() where id = a.id;
    if v_choice = 'rejected' then update public.persons set bocw_status = 'not_registered' where id = a.person_id and bocw_status = 'applied'; end if;
  end if;
  perform public.notify(a.person_id, 'bocw_' || v_choice, jsonb_build_object('ref', a.worker_no, 'reg', v_reg, 'date', v_valid));
  perform public.note('bocw.' || v_choice, a.person_id, jsonb_build_object('reason', coalesce(nullif(v_remarks, ''), a.worker_no)));
  return '{}';
end $$;

-- Duplicate and inactive records are removed by the officer, with remarks -------------------------
create function public.remove_bocw(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons; v_remarks text := btrim(coalesce(p ->> 'remarks', '')); v_name text;
begin
  perform public.require_role('alo');
  r := public.editable_person((p ->> 'person_id')::uuid);
  if r.bocw_number is null then raise exception 'not_registered_bocw'; end if;
  if length(v_remarks) < 5 then raise exception 'reason_required'; end if;
  select name_en into v_name from public.profiles where id = auth.uid();
  insert into public.bocw_removals (person_id, reg_no, remarks, by_name) values (r.id, r.bocw_number, v_remarks, v_name);
  update public.bocw_applications set status = 'deleted', remarks = v_remarks, updated_at = now() where person_id = r.id and status in ('pending', 'returned', 'approved');
  update public.persons set bocw_status = 'not_registered', bocw_number = null, bocw_valid_until = null where id = r.id;
  perform public.note('bocw.removed', r.id, jsonb_build_object('reason', v_remarks));
  return '{}';
end $$;

-- Reading ------------------------------------------------------------------------------------------
create function public.list_bocw(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare v_q text := lower(btrim(coalesce(p ->> 'q', ''))); v_status text := nullif(p ->> 'status', '');
begin
  perform public.require_role('registration', 'alo');
  return jsonb_build_object(
    'counts', jsonb_build_object(
      'registered', (select count(*) from public.persons x where x.centre_code = public.my_centre() and x.status <> 'linked' and x.bocw_status in ('registered', 'lapsed')),
      'renewal_pending', (select count(*) from public.persons x where x.centre_code = public.my_centre() and x.status <> 'linked' and x.bocw_status in ('registered', 'lapsed') and x.bocw_valid_until < current_date),
      'pending', (select count(*) from public.bocw_applications a where a.centre_code = public.my_centre() and a.status = 'pending'),
      'approved', (select count(*) from public.bocw_applications a where a.centre_code = public.my_centre() and a.status = 'approved'),
      'returned', (select count(*) from public.bocw_applications a where a.centre_code = public.my_centre() and a.status = 'returned'),
      'rejected', (select count(*) from public.bocw_applications a where a.centre_code = public.my_centre() and a.status = 'rejected'),
      'renewed', (select count(*) from public.bocw_applications a where a.centre_code = public.my_centre() and a.status = 'approved' and a.kind = 'renewal')),
    'rows', coalesce((select jsonb_agg(to_jsonb(q) order by q.created_at desc) from (
      select a.id, a.kind, a.worker_no, a.reg_no, a.person_id, a.status, a.years, a.amount, a.reg_date, a.valid_until, a.remarks, a.created_at,
        a.form ->> 'name' as name, a.form ->> 'phone' as phone, a.form ->> 'aadhaar' as aadhaar, a.form ->> 'trade' as trade, a.form ->> 'employer' as employer,
        exists (select 1 from public.bocw_payments y where y.application_id = a.id and y.status = 'success') as paid
      from public.bocw_applications a
      where a.centre_code = public.my_centre() and (v_status is null or a.status = v_status)
        and (v_q = '' or strpos(lower(concat_ws(' ', a.worker_no, a.reg_no, a.form ->> 'name', a.form ->> 'phone')), v_q) > 0)
      order by a.created_at desc limit 100) q), '[]'));
end $$;

create function public.get_bocw(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare a public.bocw_applications; v_role public.app_role := public.my_role();
begin
  perform public.require_role('registration', 'alo', 'worker');
  select * into a from public.bocw_applications x where x.id = (p ->> 'id')::uuid
    and ((v_role::text = 'worker' and x.person_id = public.my_person()) or (v_role::text <> 'worker' and x.centre_code = public.my_centre()));
  if a.id is null then return null; end if;
  return to_jsonb(a) || jsonb_build_object(
    'officer', (select jsonb_build_object('name', pr.name_en) from public.profiles pr where pr.name_en = a.decided_by_name limit 1),
    'files', coalesce((select jsonb_agg(jsonb_build_object('kind', f.kind, 'mime', f.mime, 'file_name', f.file_name,
      'content', case when f.kind in ('photo', 'signature') then f.content end) order by f.kind) from public.bocw_files f where f.application_id = a.id), '[]'),
    'payments', coalesce((select jsonb_agg(jsonb_build_object('txn', y.txn, 'amount', y.amount, 'mode', y.mode, 'status', y.status, 'at', y.at) order by y.id) from public.bocw_payments y where y.application_id = a.id), '[]'));
end $$;

create function public.get_bocw_file(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare f public.bocw_files;
begin
  perform public.require_role('registration', 'alo');
  select x.* into f from public.bocw_files x join public.bocw_applications a on a.id = x.application_id
    where a.id = (p ->> 'id')::uuid and x.kind = p ->> 'kind' and a.centre_code = public.my_centre();
  if f.application_id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return jsonb_build_object('content', f.content, 'mime', f.mime, 'file_name', f.file_name);
end $$;

-- Workers with a Board number: for renewal search and for the officer's duplicate and over-sixty lists.
create function public.find_bocw_workers(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare v_q text := lower(btrim(coalesce(p ->> 'q', ''))); v_list text := coalesce(p ->> 'list', 'search');
begin
  perform public.require_role('registration', 'alo');
  return coalesce((select jsonb_agg(to_jsonb(q) order by q.name_en) from (
    select x.id, x.ref, x.name_en, x.name_te, x.mobile, x.occupation, x.dob, public.bocw_age(x.dob) as age, x.bocw_number, x.bocw_status, x.bocw_valid_until,
      (select a.worker_no from public.bocw_applications a where a.person_id = x.id order by a.created_at desc limit 1) as worker_no,
      exists (select 1 from public.bocw_applications a where a.person_id = x.id and a.status in ('pending', 'returned')) as open_application
    from public.persons x
    where x.centre_code = public.my_centre() and x.status <> 'linked' and x.bocw_number is not null and case v_list
      when 'over60' then public.bocw_age(x.dob) >= 60
      when 'due' then x.bocw_valid_until < current_date
      else v_q <> '' and (strpos(lower(concat_ws(' ', x.bocw_number, x.mobile, x.name_en, x.ref)), v_q) > 0
        or exists (select 1 from public.bocw_applications a where a.person_id = x.id and (lower(a.worker_no) = v_q or right(a.form ->> 'aadhaar', 4) = v_q))) end
    order by x.name_en limit 50) q), '[]');
end $$;

-- The worker's own applications.
create function public.my_bocw(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('worker');
  return coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'kind', a.kind, 'worker_no', a.worker_no, 'reg_no', a.reg_no, 'status', a.status,
    'valid_until', a.valid_until, 'remarks', a.remarks, 'created_at', a.created_at) order by a.created_at desc)
    from public.bocw_applications a where a.person_id = public.my_person()), '[]');
end $$;

-- Public status check. The registration or worker number and the registered mobile number are both needed,
-- and the answer carries masked particulars only.
create function public.check_bocw_status(p jsonb) returns jsonb
  language sql stable security definer set search_path = '' as $$
  select (select jsonb_build_object('name', regexp_replace(x.name_en, '(\S)\S*(?=\s)', '\1.', 'g'), 'reg_no', coalesce(a.reg_no, x.bocw_number), 'worker_no', a.worker_no,
      'status', coalesce(a.status, x.bocw_status), 'aadhaar', a.form ->> 'aadhaar', 'trade', coalesce(a.form ->> 'trade', x.occupation),
      'reg_date', a.reg_date, 'valid_until', coalesce(a.valid_until, x.bocw_valid_until), 'district', c.district, 'officer', a.decided_by_name)
    from public.persons x
    join public.centres c on c.code = x.centre_code
    left join lateral (select * from public.bocw_applications b where b.person_id = x.id order by b.created_at desc limit 1) a on true
    where x.status <> 'linked' and x.mobile = btrim(p ->> 'mobile')
      and length(btrim(coalesce(p ->> 'number', ''))) >= 3
      and (upper(x.bocw_number) = upper(btrim(p ->> 'number')) or exists (select 1 from public.bocw_applications w where w.person_id = x.id and (upper(w.worker_no) = upper(btrim(p ->> 'number')) or upper(w.reg_no) = upper(btrim(p ->> 'number')))))
    limit 1) $$;

do $$
declare f text;
begin
  foreach f in array array['bocw_age', 'bocw_masked', 'bocw_year_end', 'bocw_district', 'bocw_store_file', 'bocw_pay'] loop
    execute format('revoke execute on function public.%I from public, anon, authenticated', f);
  end loop;
  foreach f in array array['submit_bocw', 'renew_registration', 'decide_bocw', 'remove_bocw', 'list_bocw', 'get_bocw', 'get_bocw_file', 'find_bocw_workers', 'my_bocw'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
  grant execute on function public.check_bocw_status(jsonb) to anon, authenticated;
end $$;
