-- Notifications for the worker: offers, joining dates, referral progress, appointments, record verification,
-- job mela registration. They are written by triggers on the records themselves, so no step can forget one.

create table public.notifications (
  id bigint generated always as identity primary key,
  person_id uuid not null references public.persons (id),
  kind text not null,
  data jsonb not null default '{}',
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index notifications_person on public.notifications (person_id, created_at desc);
alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
create policy notifications_read on public.notifications for select to authenticated using (person_id = public.my_person());
grant select, insert on public.notifications to service_role;

create function public.notify(p_person uuid, p_kind text, p_data jsonb default '{}') returns void
  language sql security definer set search_path = '' as $$
  insert into public.notifications (person_id, kind, data) values (p_person, p_kind, p_data) $$;
revoke execute on function public.notify(uuid, text, jsonb) from public, anon, authenticated;

-- Offers: made, not selected, joining date set, joined, did not join.
create function public.notify_offer() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare v_data jsonb; v_kind text;
begin
  select jsonb_build_object('job_role', v.job_role, 'employer', e.name, 'date', new.joined_on) into v_data
  from public.vacancies v left join public.employers e on e.id = v.employer_id where v.id = new.vacancy_id;
  if tg_op = 'INSERT' then
    v_kind := case new.status when 'offered' then 'offer_made' when 'referred' then 'offer_referred' end;
  elsif new.status is distinct from old.status then
    v_kind := case new.status when 'offered' then 'offer_made' when 'not_selected' then 'offer_not_selected' when 'joined' then 'offer_joined' when 'not_joined' then 'offer_not_joined' end;
  elsif new.status = 'accepted' and new.joined_on is distinct from old.joined_on then
    v_kind := 'joining_date';
  end if;
  if v_kind is not null then perform public.notify(new.person_id, v_kind, coalesce(v_data, '{}')); end if;
  return new;
end $$;
create trigger offers_notify after insert or update of status, joined_on on public.offers for each row execute function public.notify_offer();

-- Referral progress.
create function public.notify_referral() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status and new.status in ('acknowledged', 'returned', 'decided', 'closed') then
    perform public.notify(new.person_id, 'referral_' || new.status, jsonb_build_object('ref', new.ref, 'scheme', new.scheme, 'department', new.department, 'outcome', new.outcome));
  end if;
  return new;
end $$;
create trigger referrals_notify after update of status on public.referrals for each row execute function public.notify_referral();

-- Counselling appointments.
create function public.notify_appointment() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform public.notify(new.person_id, 'appointment_set', jsonb_build_object('starts_at', new.starts_at, 'venue', new.venue));
  elsif new.status is distinct from old.status and new.status = 'cancelled' then
    perform public.notify(new.person_id, 'appointment_cancelled', jsonb_build_object('starts_at', new.starts_at, 'venue', new.venue));
  end if;
  return new;
end $$;
create trigger appointments_notify after insert or update of status on public.appointments for each row execute function public.notify_appointment();

-- The record is verified.
create function public.notify_person() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'verified' and old.status is distinct from 'verified' then perform public.notify(new.id, 'record_verified'); end if;
  return new;
end $$;
create trigger persons_notify after update of status on public.persons for each row execute function public.notify_person();

-- Registered for a job mela.
create function public.notify_registration() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare v_event public.job_events;
begin
  select * into v_event from public.job_events where id = new.event_id;
  perform public.notify(new.person_id, 'mela_registered', jsonb_build_object('event', v_event.name, 'date', v_event.held_on, 'venue', v_event.venue, 'token', new.token));
  return new;
end $$;
create trigger registrations_notify after insert on public.event_registrations for each row execute function public.notify_registration();

-- The worker's own notifications, newest first, and marking them read.
create function public.list_notifications(p jsonb default '{}') returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('worker');
  return (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'kind', x.kind, 'data', x.data, 'at', x.created_at, 'unread', x.read_at is null) order by x.id desc), '[]')
    from (select * from public.notifications where person_id = public.my_person() order by id desc limit 30) x);
end $$;

create function public.read_notifications(p jsonb default '{}') returns jsonb
  language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_role('worker');
  update public.notifications set read_at = now() where person_id = public.my_person() and read_at is null;
  return '{}';
end $$;

do $$
declare f text;
begin
  foreach f in array array['list_notifications', 'read_notifications'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
end $$;
