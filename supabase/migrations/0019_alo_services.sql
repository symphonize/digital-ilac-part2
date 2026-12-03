-- The rest of the Assistant Labour Officer's menu, following the Labour Department's manuals: editing a worker,
-- Aadhaar seeding, enrolment figures, jurisdiction mapping, grievances through to conciliation, and the
-- Digital Labour Chowk figures. Everything is read and written only through the functions below.

create table public.bocw_edits (
  id bigint generated always as identity primary key,
  person_id uuid not null references public.persons (id),
  centre_code text not null references public.centres (code),
  changes jsonb not null,
  remarks text not null,
  by_name text,
  at timestamptz not null default now()
);

create table public.bocw_aadhaar (
  person_id uuid primary key references public.persons (id),
  mark text not null unique,
  masked text not null,
  by_name text,
  at timestamptz not null default now()
);

create table public.alo_jurisdiction (
  id bigint generated always as identity primary key,
  centre_code text not null references public.centres (code),
  district text not null,
  mandal text not null,
  by_name text,
  at timestamptz not null default now()
);
create unique index alo_jurisdiction_one on public.alo_jurisdiction (lower(district), lower(mandal));

create sequence public.grievance_seq start 5200;
create table public.grievances (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  centre_code text not null references public.centres (code),
  worker_name text not null, father_name text, mobile text not null, village text not null, mandal text not null, district text not null, uan text,
  establishment text not null, lin text, estab_mandal text not null,
  category text not null, sub_category text not null, amount numeric(12, 2),
  description text not null,
  status text not null default 'received' check (status in ('received', 'accepted', 'admitted', 'rejected', 'forwarded', 'closed')),
  forwarded_to text, meeting_on date, conciliation_on date, venue text, due_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.grievance_events (
  id bigint generated always as identity primary key,
  grievance_id uuid not null references public.grievances (id) on delete cascade,
  action text not null, note text, on_date date, by_name text,
  at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['bocw_edits', 'bocw_aadhaar', 'alo_jurisdiction', 'grievances', 'grievance_events'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;

create function public.my_name() returns text language sql stable security definer set search_path = '' as $$
  select name_en from public.profiles where id = auth.uid() $$;

-- Workers with a Board number: now also the whole list, and those without Aadhaar -----------------
create or replace function public.find_bocw_workers(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare v_q text := lower(btrim(coalesce(p ->> 'q', ''))); v_list text := coalesce(p ->> 'list', 'search');
begin
  perform public.require_role('registration', 'alo');
  return coalesce((select jsonb_agg(to_jsonb(q) order by q.name_en) from (
    select x.id, x.ref, x.name_en, x.name_te, x.mobile, x.occupation, x.address, x.dob, public.bocw_age(x.dob) as age, x.bocw_number, x.bocw_status, x.bocw_valid_until,
      (select a.worker_no from public.bocw_applications a where a.person_id = x.id order by a.created_at desc limit 1) as worker_no,
      coalesce((select s.masked from public.bocw_aadhaar s where s.person_id = x.id),
        (select a.form ->> 'aadhaar' from public.bocw_applications a where a.person_id = x.id and a.form ->> 'aadhaar' is not null order by a.created_at desc limit 1)) as aadhaar,
      exists (select 1 from public.bocw_applications a where a.person_id = x.id and a.status in ('pending', 'returned')) as open_application
    from public.persons x
    where x.centre_code = public.my_centre() and x.status <> 'linked' and x.bocw_number is not null and case v_list
      when 'over60' then public.bocw_age(x.dob) >= 60
      when 'due' then x.bocw_valid_until < current_date
      when 'unseeded' then not exists (select 1 from public.bocw_aadhaar s where s.person_id = x.id)
        and not exists (select 1 from public.bocw_applications a where a.person_id = x.id and a.form ->> 'aadhaar' is not null)
      when 'all' then v_q = '' or strpos(lower(concat_ws(' ', x.bocw_number, x.mobile, x.name_en, x.ref, x.occupation)), v_q) > 0
      else v_q <> '' and (strpos(lower(concat_ws(' ', x.bocw_number, x.mobile, x.name_en, x.ref)), v_q) > 0
        or exists (select 1 from public.bocw_applications a where a.person_id = x.id and (lower(a.worker_no) = v_q or right(a.form ->> 'aadhaar', 4) = v_q))) end
    order by x.name_en limit 100) q), '[]');
end $$;

-- Edit worker: what changed, why and by whom is kept ----------------------------------------------
create function public.edit_bocw_worker(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons; v_mobile text := btrim(coalesce(p ->> 'mobile', '')); v_address text := btrim(coalesce(p ->> 'address', ''));
  v_trade text := btrim(coalesce(p ->> 'occupation', '')); v_remarks text := btrim(coalesce(p ->> 'remarks', '')); v_changes jsonb := '{}';
begin
  perform public.require_role('alo');
  r := public.editable_person((p ->> 'person_id')::uuid);
  if r.bocw_number is null then raise exception 'not_registered_bocw'; end if;
  if v_mobile !~ '^[6-9][0-9]{9}$' then raise exception 'invalid_mobile'; end if;
  if v_address = '' or v_trade = '' then raise exception 'missing_fields:address,occupation'; end if;
  if length(v_remarks) < 5 then raise exception 'reason_required'; end if;
  if v_mobile is distinct from r.mobile then v_changes := v_changes || jsonb_build_object('mobile', jsonb_build_array(r.mobile, v_mobile)); end if;
  if v_address is distinct from r.address then v_changes := v_changes || jsonb_build_object('address', jsonb_build_array(r.address, v_address)); end if;
  if v_trade is distinct from r.occupation then v_changes := v_changes || jsonb_build_object('occupation', jsonb_build_array(r.occupation, v_trade)); end if;
  if v_changes = '{}' then raise exception 'nothing_changed'; end if;
  update public.persons set mobile = v_mobile, address = v_address, occupation = v_trade where id = r.id;
  insert into public.bocw_edits (person_id, centre_code, changes, remarks, by_name) values (r.id, r.centre_code, v_changes, v_remarks, public.my_name());
  perform public.note('bocw.edited', r.id, jsonb_build_object('reason', v_remarks));
  return '{}';
end $$;

create function public.list_bocw_edits(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('alo');
  return coalesce((select jsonb_agg(to_jsonb(q) order by q.id desc) from (
    select e.id, e.changes, e.remarks, e.by_name, e.at, x.name_en, x.name_te, x.bocw_number
    from public.bocw_edits e join public.persons x on x.id = e.person_id
    where e.centre_code = public.my_centre() order by e.id desc limit 100) q), '[]');
end $$;

-- Aadhaar seeding ---------------------------------------------------------------------------------
create function public.seed_aadhaar(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons; v text := regexp_replace(coalesce(p ->> 'aadhaar', ''), '\s', '', 'g'); v_mark text;
begin
  perform public.require_role('alo');
  r := public.editable_person((p ->> 'person_id')::uuid);
  if r.bocw_number is null then raise exception 'not_registered_bocw'; end if;
  if v !~ '^[0-9]{12}$' then raise exception 'invalid_aadhaar'; end if;
  v_mark := public.bocw_mark(v);
  if exists (select 1 from public.bocw_aadhaar s where s.mark = v_mark and s.person_id <> r.id)
     or exists (select 1 from public.bocw_applications a where a.aadhaar_mark = v_mark and a.person_id <> r.id and a.status in ('pending', 'approved')) then raise exception 'aadhaar_in_use'; end if;
  insert into public.bocw_aadhaar (person_id, mark, masked, by_name) values (r.id, v_mark, public.bocw_masked(v), public.my_name())
  on conflict (person_id) do update set mark = excluded.mark, masked = excluded.masked, by_name = excluded.by_name, at = now();
  perform public.note('bocw.aadhaar_seeded', r.id, '{}');
  return '{}';
end $$;

create or replace function public.check_bocw_status(p jsonb) returns jsonb
  language sql stable security definer set search_path = '' as $$
  select (select jsonb_build_object('name', x.name_en, 'reg_no', x.bocw_number,
      'aadhaar', coalesce(s.masked, a.form ->> 'aadhaar'), 'father', a.form ->> 'father_name', 'trade', coalesce(x.occupation, a.form ->> 'trade'),
      'reg_date', a.reg_date, 'valid_until', x.bocw_valid_until, 'district', c.district, 'office', regexp_replace(c.name_en, '^ILAC ', ''))
    from public.persons x
    join public.centres c on c.code = x.centre_code
    left join public.bocw_aadhaar s on s.person_id = x.id
    left join lateral (select * from public.bocw_applications b where b.person_id = x.id and b.status = 'approved' order by b.decided_at desc limit 1) a on true
    where x.status <> 'linked' and x.bocw_number is not null and x.bocw_status in ('registered', 'lapsed')
      and case p ->> 'by'
        when 'registration' then length(btrim(coalesce(p ->> 'value', ''))) >= 6 and (upper(x.bocw_number) = upper(btrim(p ->> 'value'))
          or exists (select 1 from public.bocw_applications w where w.person_id = x.id and upper(w.worker_no) = upper(btrim(p ->> 'value'))))
        when 'mobile' then (p ->> 'value') ~ '^[6-9][0-9]{9}$' and x.mobile = p ->> 'value'
        when 'aadhaar' then (p ->> 'value') ~ '^[0-9]{12}$' and (s.mark = public.bocw_mark(p ->> 'value')
          or exists (select 1 from public.bocw_applications w where w.person_id = x.id and w.aadhaar_mark = public.bocw_mark(p ->> 'value')))
        else false end
    order by x.bocw_valid_until desc nulls last
    limit 1) $$;

-- Enrolment figures and the Digital Labour Chowk figures ------------------------------------------
create function public.bocw_report(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('alo');
  return jsonb_build_object(
    'trades', coalesce((select jsonb_agg(to_jsonb(q) order by q.total desc) from (
      select coalesce(occupation, '—') as label, count(*) as total, count(*) filter (where bocw_valid_until >= current_date) as valid, count(*) filter (where bocw_valid_until < current_date) as expired
      from public.persons where centre_code = public.my_centre() and status <> 'linked' and bocw_number is not null group by 1) q), '[]'),
    'months', coalesce((select jsonb_agg(to_jsonb(q) order by q.label desc) from (
      select to_char(created_at, 'YYYY-MM') as label, count(*) filter (where kind = 'new') as new, count(*) filter (where kind = 'legacy') as legacy, count(*) filter (where kind = 'renewal') as renewal,
        count(*) filter (where status = 'approved') as approved
      from public.bocw_applications where centre_code = public.my_centre() group by 1) q), '[]'));
end $$;

create function public.chowk_report(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('alo');
  return jsonb_build_object(
    'employers', (select count(*) from public.employers where centre_code = public.my_centre()),
    'workers', (select count(*) from public.persons where centre_code = public.my_centre() and status <> 'linked'),
    'open_jobs', (select count(*) from public.vacancies where centre_code = public.my_centre() and status = 'open'),
    'offers', (select count(*) from public.offers o join public.vacancies v on v.id = o.vacancy_id where v.centre_code = public.my_centre()),
    'joined', (select count(*) from public.offers o join public.vacancies v on v.id = o.vacancy_id where v.centre_code = public.my_centre() and o.status = 'joined'),
    'jobs', coalesce((select jsonb_agg(to_jsonb(q) order by q.job_role) from (
      select v.job_role, e.name as employer, v.location, v.positions, v.wage, v.status
      from public.vacancies v left join public.employers e on e.id = v.employer_id where v.centre_code = public.my_centre() order by v.job_role limit 100) q), '[]'));
end $$;

-- Jurisdiction mapping: the mandals under this office ---------------------------------------------
create function public.list_jurisdiction(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('alo');
  return coalesce((select jsonb_agg(to_jsonb(j) - 'centre_code' order by j.district, j.mandal) from public.alo_jurisdiction j where j.centre_code = public.my_centre()), '[]');
end $$;

create function public.add_jurisdiction(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_district text := btrim(coalesce(p ->> 'district', '')); v_mandal text := btrim(coalesce(p ->> 'mandal', ''));
begin
  perform public.require_role('alo');
  if v_district = '' or v_mandal = '' then raise exception 'missing_fields:district,mandal'; end if;
  if exists (select 1 from public.alo_jurisdiction where lower(district) = lower(v_district) and lower(mandal) = lower(v_mandal)) then raise exception 'already_mapped'; end if;
  insert into public.alo_jurisdiction (centre_code, district, mandal, by_name) values (public.my_centre(), v_district, v_mandal, public.my_name());
  return '{}';
end $$;

create function public.remove_jurisdiction(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_role('alo');
  delete from public.alo_jurisdiction where id = (p ->> 'id')::bigint and centre_code = public.my_centre();
  if not found then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return '{}';
end $$;

-- Grievances --------------------------------------------------------------------------------------
create function public.file_grievance(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare k text; missing text[] := '{}'; v_id uuid; v_ref text; v_cat text := p ->> 'category'; v_sub text := p ->> 'sub_category';
begin
  perform public.require_role('alo');
  foreach k in array array['worker_name', 'mobile', 'district', 'mandal', 'village', 'establishment', 'estab_mandal', 'category', 'sub_category', 'description'] loop
    if btrim(coalesce(p ->> k, '')) = '' then missing := missing || k; end if;
  end loop;
  if cardinality(missing) > 0 then raise exception 'missing_fields:%', array_to_string(missing, ','); end if;
  if (p ->> 'mobile') !~ '^[6-9][0-9]{9}$' then raise exception 'invalid_mobile'; end if;
  if v_cat !~ '^[A-Z]{2}$' or v_sub !~ '^[A-Z]{2}$' then raise exception 'invalid_value'; end if;
  if length(btrim(p ->> 'description')) < 10 then raise exception 'description_short'; end if;
  v_ref := public.bocw_district(public.my_centre()) || '-' || v_cat || '-' || v_sub || '-' || nextval('public.grievance_seq') || '-' || to_char(current_date, 'MM-YY');
  insert into public.grievances (ref, centre_code, worker_name, father_name, mobile, village, mandal, district, uan, establishment, lin, estab_mandal, category, sub_category, amount, description)
  values (v_ref, public.my_centre(), btrim(p ->> 'worker_name'), nullif(btrim(p ->> 'father_name'), ''), p ->> 'mobile', btrim(p ->> 'village'), btrim(p ->> 'mandal'), btrim(p ->> 'district'), nullif(btrim(p ->> 'uan'), ''),
    btrim(p ->> 'establishment'), nullif(btrim(p ->> 'lin'), ''), btrim(p ->> 'estab_mandal'), v_cat, v_sub, nullif(p ->> 'amount', '')::numeric, btrim(p ->> 'description'))
  returning id into v_id;
  insert into public.grievance_events (grievance_id, action, by_name) values (v_id, 'received', public.my_name());
  return jsonb_build_object('id', v_id, 'ref', v_ref);
end $$;

-- received: accept, reject or forward. accepted: joint meeting, admit under the Industrial Disputes Act, or close.
-- admitted: conciliation sitting or close. Conciliation runs to a limit of 45 days.
create function public.act_grievance(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare g public.grievances; v_action text := p ->> 'action'; v_note text := btrim(coalesce(p ->> 'note', '')); v_date date := nullif(p ->> 'on_date', '')::date;
  v_to text := btrim(coalesce(p ->> 'forward_to', '')); v_venue text := btrim(coalesce(p ->> 'venue', ''));
begin
  perform public.require_role('alo');
  select * into g from public.grievances where id = (p ->> 'id')::uuid and centre_code = public.my_centre() for update;
  if g.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if not coalesce((case g.status when 'received' then v_action in ('accept', 'reject', 'forward') when 'accepted' then v_action in ('meeting', 'admit', 'close')
      when 'admitted' then v_action in ('conciliation', 'close') else false end), false) then raise exception 'wrong_stage'; end if;
  if v_action in ('reject', 'forward', 'meeting', 'conciliation', 'close') and length(v_note) < 5 then raise exception 'reason_required'; end if;
  if v_action in ('meeting', 'admit', 'conciliation') and v_date is null then raise exception 'missing_fields:on_date'; end if;
  if v_action = 'forward' and v_to = '' then raise exception 'missing_fields:forward_to'; end if;
  if v_action = 'admit' and v_venue = '' then raise exception 'missing_fields:venue'; end if;
  update public.grievances set updated_at = now(),
    status = case v_action when 'accept' then 'accepted' when 'reject' then 'rejected' when 'forward' then 'forwarded' when 'admit' then 'admitted' when 'close' then 'closed' else status end,
    forwarded_to = case when v_action = 'forward' then v_to else forwarded_to end,
    meeting_on = case when v_action = 'meeting' then v_date else meeting_on end,
    conciliation_on = case when v_action in ('admit', 'conciliation') then v_date else conciliation_on end,
    venue = case when v_action = 'admit' then v_venue else venue end,
    due_on = case when v_action = 'admit' then current_date + 45 else due_on end
  where id = g.id;
  insert into public.grievance_events (grievance_id, action, note, on_date, by_name) values (g.id, v_action, nullif(v_note, ''), v_date, public.my_name());
  return '{}';
end $$;

create function public.list_grievances(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('alo');
  return coalesce((select jsonb_agg(to_jsonb(g) - 'centre_code' order by g.created_at desc) from public.grievances g where g.centre_code = public.my_centre()), '[]');
end $$;

create function public.get_grievance(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare g public.grievances;
begin
  perform public.require_role('alo');
  select * into g from public.grievances where id = (p ->> 'id')::uuid and centre_code = public.my_centre();
  if g.id is null then return null; end if;
  return to_jsonb(g) || jsonb_build_object('events', (select jsonb_agg(to_jsonb(e) - 'grievance_id' order by e.id) from public.grievance_events e where e.grievance_id = g.id));
end $$;

do $$
declare f text;
begin
  execute 'revoke execute on function public.my_name() from public, anon, authenticated';
  foreach f in array array['edit_bocw_worker', 'list_bocw_edits', 'seed_aadhaar', 'bocw_report', 'chowk_report', 'list_jurisdiction', 'add_jurisdiction', 'remove_jurisdiction',
      'file_grievance', 'act_grievance', 'list_grievances', 'get_grievance'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
end $$;
