-- Check Worker Status as the Labour Department's portal shows it: search by Registration ID, mobile number or
-- Aadhaar number; the answer is name, registration number, Aadhaar (masked), father name, trade, date of
-- registration, validity, district and the Assistant Labour Officer's office.

-- To find a worker by Aadhaar without keeping the number, a keyed fingerprint of it is stored.
create table public.bocw_key (pepper text not null);
insert into public.bocw_key values (gen_random_uuid()::text || gen_random_uuid()::text);
alter table public.bocw_key enable row level security;
revoke all on public.bocw_key from anon, authenticated;

alter table public.bocw_applications add column aadhaar_mark text;
create index bocw_aadhaar_mark on public.bocw_applications (aadhaar_mark);

create function public.bocw_mark(p text) returns text language sql stable security definer set search_path = '' as $$
  select encode(sha256(convert_to(k.pepper || p, 'UTF8')), 'hex') from public.bocw_key k $$;

alter function public.submit_bocw(jsonb) rename to submit_bocw_form;
create function public.submit_bocw(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_out jsonb := public.submit_bocw_form(p); v_aadhaar text := regexp_replace(coalesce(p ->> 'aadhaar', ''), '\s', '', 'g');
begin
  if v_aadhaar <> '' then update public.bocw_applications set aadhaar_mark = public.bocw_mark(v_aadhaar) where id = (v_out ->> 'id')::uuid; end if;
  return v_out;
end $$;

-- p: { by: 'registration' | 'mobile' | 'aadhaar', value }. Registered workers only.
create or replace function public.check_bocw_status(p jsonb) returns jsonb
  language sql stable security definer set search_path = '' as $$
  select (select jsonb_build_object('name', x.name_en, 'reg_no', x.bocw_number,
      'aadhaar', a.form ->> 'aadhaar', 'father', a.form ->> 'father_name', 'trade', coalesce(a.form ->> 'trade', x.occupation),
      'reg_date', a.reg_date, 'valid_until', x.bocw_valid_until, 'district', c.district, 'office', regexp_replace(c.name_en, '^ILAC ', ''))
    from public.persons x
    join public.centres c on c.code = x.centre_code
    left join lateral (select * from public.bocw_applications b where b.person_id = x.id and b.status = 'approved' order by b.decided_at desc limit 1) a on true
    where x.status <> 'linked' and x.bocw_number is not null and x.bocw_status in ('registered', 'lapsed')
      and case p ->> 'by'
        when 'registration' then length(btrim(coalesce(p ->> 'value', ''))) >= 6 and (upper(x.bocw_number) = upper(btrim(p ->> 'value'))
          or exists (select 1 from public.bocw_applications w where w.person_id = x.id and upper(w.worker_no) = upper(btrim(p ->> 'value'))))
        when 'mobile' then (p ->> 'value') ~ '^[6-9][0-9]{9}$' and x.mobile = p ->> 'value'
        when 'aadhaar' then (p ->> 'value') ~ '^[0-9]{12}$' and exists (select 1 from public.bocw_applications w where w.person_id = x.id and w.aadhaar_mark = public.bocw_mark(p ->> 'value'))
        else false end
    order by x.bocw_valid_until desc nulls last
    limit 1) $$;

revoke execute on function public.submit_bocw_form(jsonb) from public, anon, authenticated;
revoke execute on function public.bocw_mark(text) from public, anon, authenticated;
revoke execute on function public.submit_bocw(jsonb) from public, anon;
grant execute on function public.submit_bocw(jsonb) to authenticated;
