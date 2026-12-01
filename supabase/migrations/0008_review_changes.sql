-- Review changes: rules are drafted by one Administrator and approved by another, versions can be
-- restored; BOCW status, validity and renewal; household baseline; worksites linked to demand.

-- Rules: draft, approval by a second Administrator, then in force --------------------------
drop trigger if exists apply_config on public.config_versions;
drop function if exists public.apply_config();

create or replace function public.decide_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.config_versions; choice text := p ->> 'decision'; v_reason text := btrim(coalesce(p ->> 'reason', '')); v_name text;
begin
  perform public.require_role('admin');
  if choice is null or choice not in ('active', 'rejected', 'returned') then raise exception 'invalid_value'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  select * into c from public.config_versions where id = (p ->> 'config_id')::bigint for update;
  if c.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if c.status <> 'draft' then raise exception 'already_decided'; end if;
  if c.created_by = auth.uid() then raise exception 'own_record'; end if;
  select name_en into v_name from public.profiles where id = auth.uid();
  if choice = 'active' then update public.config_versions set status = 'retired' where key = c.key and status = 'active'; end if;
  update public.config_versions set status = choice, decided_by = auth.uid(), decided_by_name = v_name, decided_at = now(), reason = v_reason where id = c.id;
  perform public.note('config.' || choice, null, jsonb_build_object('key', c.key, 'version', c.version, 'reason', v_reason));
  return '{}';
end $$;

-- Restoring an earlier version proposes it again, so it is approved like any other change.
create function public.restore_config(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare c public.config_versions; v_name text; v_version int;
begin
  perform public.require_role('admin');
  select * into c from public.config_versions where id = (p ->> 'config_id')::bigint;
  if c.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if c.status <> 'retired' then raise exception 'wrong_stage'; end if;
  perform pg_advisory_xact_lock(hashtext('config:' || c.key));
  if exists (select 1 from public.config_versions where key = c.key and status = 'draft') then raise exception 'draft_pending'; end if;
  select max(version) + 1 into v_version from public.config_versions where key = c.key;
  select name_en into v_name from public.profiles where id = auth.uid();
  insert into public.config_versions (key, version, value, created_by, created_by_name) values (c.key, v_version, c.value, auth.uid(), v_name);
  perform public.note('config.restore_proposed', null, jsonb_build_object('key', c.key, 'version', v_version, 'reason', c.version::text));
  return '{}';
end $$;

-- BOCW registration: number, status, validity and renewal ----------------------------------
alter table public.persons add column bocw_status text not null default 'not_registered'
  check (bocw_status in ('not_registered', 'applied', 'registered', 'lapsed'));
alter table public.persons add column bocw_valid_until date;
update public.persons set bocw_status = 'applied' where bocw_number is not null;

create table public.bocw_renewals (
  id bigint generated always as identity primary key,
  person_id uuid not null references public.persons (id),
  reference text not null check (length(reference) between 3 and 80),
  previous_until date,
  valid_until date not null,
  by_name text, at timestamptz not null default now()
);

create function public.apply_bocw(p_person uuid, p jsonb) returns void
  language plpgsql security definer set search_path = '' as $$
declare v_number text := nullif(btrim(p ->> 'bocw_number'), ''); v_status text := coalesce(nullif(p ->> 'bocw_status', ''), 'not_registered');
  v_until date := nullif(p ->> 'bocw_valid_until', '')::date;
begin
  if v_status not in ('not_registered', 'applied', 'registered', 'lapsed') then raise exception 'invalid_value'; end if;
  if v_status in ('registered', 'lapsed') and (v_number is null or v_until is null) then raise exception 'missing_fields:bocw_number,bocw_valid_until'; end if;
  if v_status = 'not_registered' then v_number := null; v_until := null; end if;
  update public.persons set bocw_number = v_number, bocw_status = v_status, bocw_valid_until = v_until where id = p_person;
end $$;

-- Registration records the BOCW details in the same transaction as the person.
alter function public.register_person(jsonb) rename to register_person_core;
create function public.register_person(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
  result := public.register_person_core(p);
  if coalesce(p ->> 'bocw_status', '') <> '' then perform public.apply_bocw((result ->> 'id')::uuid, p); end if;
  return result;
end $$;

create function public.set_bocw(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons;
begin
  perform public.require_role('registration', 'supervisor');
  r := public.editable_person((p ->> 'person_id')::uuid);
  perform public.apply_bocw(r.id, p);
  perform public.note('bocw.recorded', r.id, jsonb_build_object('reason', p ->> 'bocw_status'));
  return '{}';
end $$;

create function public.renew_bocw(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons; v_until date := nullif(p ->> 'valid_until', '')::date;
begin
  perform public.require_role('registration', 'supervisor');
  r := public.editable_person((p ->> 'person_id')::uuid);
  if r.bocw_number is null or r.bocw_status not in ('registered', 'lapsed') then raise exception 'not_registered_bocw'; end if;
  if v_until is null or v_until <= current_date or v_until <= coalesce(r.bocw_valid_until, current_date) then raise exception 'renewal_date'; end if;
  insert into public.bocw_renewals (person_id, reference, previous_until, valid_until, by_name)
  select r.id, btrim(p ->> 'reference'), r.bocw_valid_until, v_until, name_en from public.profiles where id = auth.uid();
  update public.persons set bocw_status = 'registered', bocw_valid_until = v_until where id = r.id;
  perform public.note('bocw.renewed', r.id, jsonb_build_object('reason', btrim(p ->> 'reference')));
  return '{}';
end $$;

-- Household baseline ----------------------------------------------------------------------
create table public.household_baselines (
  person_id uuid primary key references public.persons (id),
  housing text not null check (housing in ('own', 'rented', 'worksite_shelter', 'other')),
  ration_card text not null check (ration_card in ('rice_card', 'other_card', 'none')),
  income_band text not null check (income_band in ('below_10000', '10000_20000', 'above_20000')),
  native_district text not null check (length(native_district) between 2 and 80),
  earning_members int not null check (earning_members between 0 and 20),
  school_age_children int not null check (school_age_children between 0 and 20),
  bank_account boolean not null,
  by_name text, at timestamptz not null default now()
);

create function public.save_baseline(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons;
begin
  perform public.require_role('registration', 'supervisor');
  r := public.editable_person((p ->> 'person_id')::uuid);
  insert into public.household_baselines (person_id, housing, ration_card, income_band, native_district, earning_members, school_age_children, bank_account, by_name)
  select r.id, p ->> 'housing', p ->> 'ration_card', p ->> 'income_band', btrim(p ->> 'native_district'),
    (p ->> 'earning_members')::int, (p ->> 'school_age_children')::int, coalesce(p ->> 'bank_account' = 'true', false), name_en
  from public.profiles where id = auth.uid()
  on conflict (person_id) do update set housing = excluded.housing, ration_card = excluded.ration_card, income_band = excluded.income_band,
    native_district = excluded.native_district, earning_members = excluded.earning_members, school_age_children = excluded.school_age_children,
    bank_account = excluded.bank_account, by_name = excluded.by_name, at = now();
  perform public.note('household.baseline_saved', r.id);
  return '{}';
end $$;

alter table public.bocw_renewals enable row level security;
alter table public.household_baselines enable row level security;
-- Whoever may read the person may read these; a worker reads their own.
create policy renewals_read on public.bocw_renewals for select to authenticated
  using (exists (select 1 from public.persons p where p.id = person_id));
create policy baselines_read on public.household_baselines for select to authenticated
  using (exists (select 1 from public.persons p where p.id = person_id));
revoke all on public.bocw_renewals, public.household_baselines from anon, authenticated;
grant select on public.bocw_renewals, public.household_baselines to authenticated;
grant select, insert, update on public.household_baselines to service_role;

create function public.get_household(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'baseline', (select to_jsonb(b) from public.household_baselines b where b.person_id = x.id),
    'renewals', (select coalesce(jsonb_agg(to_jsonb(n) order by n.id desc), '[]') from public.bocw_renewals n where n.person_id = x.id))
  from public.persons x
  where x.id = (p ->> 'id')::uuid or (p ->> 'id' is null and x.user_id = auth.uid()) $$;

-- Worksites linked to an employer's demand -------------------------------------------------
create function public.own_worksite(w uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.employers e where e.user_id = auth.uid() and (
    exists (select 1 from public.vacancies v where v.employer_id = e.id and v.worksite_id = w)
    or exists (select 1 from public.worksites s where s.id = w and s.centre_code = e.centre_code and s.employer = e.name))) $$;
create policy worksites_employer on public.worksites for select to authenticated
  using (public.my_role() = 'employer' and public.own_worksite(id));

-- An employer links demand only to their own worksite.
create function public.check_vacancy_site() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role() = 'employer' and new.worksite_id is not null and not public.own_worksite(new.worksite_id) then
    raise exception using errcode = 'P0002', message = 'not_found';
  end if;
  return new;
end $$;
create trigger vacancy_site before insert on public.vacancies for each row execute function public.check_vacancy_site();

do $$
declare f text;
begin
  foreach f in array array['decide_config', 'restore_config', 'register_person', 'set_bocw', 'renew_bocw', 'save_baseline', 'get_household', 'own_worksite'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
  foreach f in array array['register_person_core', 'apply_bocw', 'check_vacancy_site'] loop
    execute format('revoke execute on function public.%I from public, anon, authenticated', f);
  end loop;
end $$;
