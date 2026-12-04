-- Trip Authorisation and Passenger Reconciliation Statement (RFP Annexure F): the journey and its safety particulars,
-- substitution with the capacity rechecked, arrival and handover at the site, and a return in which transfers and
-- approved alternatives are separate and an unaccounted passenger keeps the trip open.

alter table public.trips
  add column destination text check (length(destination) <= 200),
  add column route text check (length(route) <= 300),
  add column stops text check (length(stops) <= 300),
  add column planned_departure timestamptz,
  add column planned_return timestamptz,
  add column driver_contact text,
  add column escort_contact text,
  add column receiving_officer text check (length(receiving_officer) <= 120),
  add column readiness_ref text check (length(readiness_ref) <= 80),
  add column briefing text check (length(briefing) <= 500),
  add column emergency_contact text check (length(emergency_contact) <= 120),
  add column arrived_at timestamptz,
  add column received_by text check (length(received_by) <= 120),
  add column handover_note text check (length(handover_note) <= 300),
  add column verified_by text;

alter table public.trip_passengers
  add column handed_over boolean not null default false,
  add column ack_ref text check (length(ack_ref) <= 80);
alter table public.trip_passengers drop constraint trip_passengers_back_check;
alter table public.trip_passengers add constraint trip_passengers_back_check
  check (back in ('pending', 'returned', 'transferred', 'other_arrangement', 'not_returned', 'not_applicable'));

alter function public.create_trip(jsonb) rename to create_trip_core;
create function public.create_trip(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb; v_id uuid; v_out timestamptz := (nullif(p ->> 'planned_departure', '')::timestamp) at time zone 'Asia/Kolkata';
  v_back timestamptz := (nullif(p ->> 'planned_return', '')::timestamp) at time zone 'Asia/Kolkata';
  v_driver text := nullif(btrim(p ->> 'driver_contact'), ''); v_escort text := nullif(btrim(p ->> 'escort_contact'), '');
begin
  if v_back <= v_out then raise exception 'return_before_departure'; end if;
  if v_driver !~ '^[6-9][0-9]{9}$' or v_escort !~ '^[6-9][0-9]{9}$' then raise exception 'invalid_mobile'; end if;
  result := public.create_trip_core(p);
  select t.id into v_id from public.trips t where t.created_by = auth.uid() order by t.created_at desc, t.ref desc limit 1;
  update public.trips set destination = nullif(btrim(p ->> 'destination'), ''), route = nullif(btrim(p ->> 'route'), ''), stops = nullif(btrim(p ->> 'stops'), ''),
    planned_departure = v_out, planned_return = v_back, driver_contact = v_driver, escort_contact = v_escort,
    receiving_officer = nullif(btrim(p ->> 'receiving_officer'), ''), readiness_ref = nullif(btrim(p ->> 'readiness_ref'), ''),
    briefing = nullif(btrim(p ->> 'briefing'), ''), emergency_contact = nullif(btrim(p ->> 'emergency_contact'), '')
  where id = v_id;
  return result;
end $$;

-- Before departure only. The vehicle's licensed capacity is checked again, and an authorised trip goes back for approval.
create function public.substitute_passenger(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips; v_remove uuid := nullif(p ->> 'remove', '')::uuid; v_add uuid := nullif(p ->> 'add', '')::uuid; v_reason text := btrim(coalesce(p ->> 'reason', ''));
  x public.persons; v_again boolean;
begin
  perform public.require_role('training');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status not in ('awaiting_approval', 'authorised', 'sent_back') then raise exception 'wrong_stage'; end if;
  if v_remove is null and v_add is null then raise exception 'invalid_value'; end if;
  if length(v_reason) < 5 then raise exception 'reason_required'; end if;
  if v_remove is not null then
    delete from public.trip_passengers where trip_id = t.id and person_id = v_remove;
    if not found then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  end if;
  if v_add is not null then
    select * into x from public.persons where id = v_add and centre_code = t.centre_code and status <> 'linked';
    if x.id is null then raise exception 'not_enrolled'; end if;
    insert into public.trip_passengers (trip_id, person_id, person_ref, person_name) values (t.id, x.id, x.ref, x.name_en) on conflict do nothing;
  end if;
  if (select count(*) from public.trip_passengers where trip_id = t.id) > t.seats then raise exception 'over_capacity'; end if;
  if not exists (select 1 from public.trip_passengers where trip_id = t.id) then raise exception 'no_passengers'; end if;
  select (value ->> 'approval_required')::boolean into v_again from public.config_versions where key = 'trip' and status = 'active';
  if v_again and t.status = 'authorised' then update public.trips set status = 'awaiting_approval', decided_by_name = null, decision_reason = null where id = t.id; end if;
  perform public.note('trip.passengers_changed', null, jsonb_build_object('trip', t.ref, 'reason', v_reason));
  return '{}';
end $$;

create function public.record_arrival(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips; ids uuid[]; v_by text := btrim(coalesce(p ->> 'received_by', '')); v_note text := nullif(btrim(p ->> 'note'), '');
begin
  perform public.require_role('training');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status <> 'departed' or t.arrived_at is not null then raise exception 'wrong_stage'; end if;
  if length(v_by) < 2 then raise exception 'missing_fields:received_by'; end if;
  select coalesce(array_agg(x::uuid), '{}') into ids from jsonb_array_elements_text(coalesce(p -> 'handed', '[]')) x;
  if exists (select 1 from unnest(ids) i where not exists (select 1 from public.trip_passengers where trip_id = t.id and person_id = i and outward = 'boarded')) then raise exception 'not_enrolled'; end if;
  if exists (select 1 from public.trip_passengers where trip_id = t.id and outward = 'boarded' and not person_id = any (ids)) and length(coalesce(v_note, '')) < 5 then raise exception 'reason_required'; end if;
  update public.trip_passengers set handed_over = person_id = any (ids) where trip_id = t.id and outward = 'boarded';
  update public.trips set arrived_at = now(), received_by = v_by, handover_note = v_note where id = t.id;
  perform public.note('trip.arrived', null, jsonb_build_object('trip', t.ref, 'handed', cardinality(ids)));
  return '{}';
end $$;

-- One passenger at a time: returned, an acknowledged transfer, or an approved alternative. Also closes an exception.
create or replace function public.record_return(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips; v_back text := p ->> 'back'; v_note text := nullif(btrim(p ->> 'note'), ''); v_ack text := nullif(btrim(p ->> 'ack_ref'), '');
begin
  perform public.require_role('training');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status <> 'departed' then raise exception 'wrong_stage'; end if;
  if v_back is null or v_back not in ('returned', 'transferred', 'other_arrangement') then raise exception 'invalid_value'; end if;
  if v_back <> 'returned' and length(coalesce(v_note, '')) < 5 then raise exception 'reason_required'; end if;
  if v_back = 'transferred' and v_ack is null then raise exception 'missing_fields:ack_ref'; end if;
  update public.trip_passengers set back = v_back, back_note = v_note, ack_ref = v_ack
  where trip_id = t.id and person_id = (p ->> 'person_id')::uuid and outward = 'boarded' and back in ('pending', 'not_returned');
  if not found then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  perform public.note('trip.return_recorded', (p ->> 'person_id')::uuid, jsonb_build_object('trip', t.ref, 'reason', v_note));
  return '{}';
end $$;

-- The centre officer verifies the return. A passenger who did not return is recorded, and the trip stays open.
create or replace function public.complete_trip(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare t public.trips; v_in int := nullif(btrim(p ->> 'odometer_in'), '')::int; v_all text := p ->> 'all_returned'; ids uuid[];
begin
  perform public.require_role('training');
  t := public.own_centre_trip((p ->> 'trip_id')::uuid);
  if t.status <> 'departed' then raise exception 'wrong_stage'; end if;
  if v_all = 'true' then
    update public.trip_passengers set back = 'returned' where trip_id = t.id and outward = 'boarded' and back = 'pending';
  elsif v_all = 'false' then
    select array_agg(distinct x::uuid) into ids from jsonb_array_elements_text(coalesce(p -> 'not_returned', '[]')) x;
    if ids is null then raise exception 'missing_fields:not_returned'; end if;
    if exists (select 1 from unnest(ids) i where not exists (select 1 from public.trip_passengers where trip_id = t.id and person_id = i and outward = 'boarded')) then raise exception 'not_enrolled'; end if;
    update public.trip_passengers set back = case when person_id = any (ids) then 'not_returned' else 'returned' end,
      back_note = case when person_id = any (ids) then 'Did not return' else back_note end
    where trip_id = t.id and outward = 'boarded' and back = 'pending';
    perform public.note('trip.exception', null, jsonb_build_object('trip', t.ref, 'reason', cardinality(ids) || ' not returned'));
    return '{"open": true}';
  end if;
  if exists (select 1 from public.trip_passengers where trip_id = t.id and outward = 'boarded' and back in ('pending', 'not_returned')) then raise exception 'unaccounted'; end if;
  if v_in is null then raise exception 'missing_fields:odometer_in'; end if;
  if v_in < t.odometer_out then raise exception 'reading_lower'; end if;
  update public.trips set status = 'completed', completed_at = now(), odometer_in = v_in, verified_by = (select name_en from public.profiles where id = auth.uid()) where id = t.id;
  perform public.note('trip.completed', null, jsonb_build_object('trip', t.ref, 'km', v_in - t.odometer_out));
  return '{}';
end $$;

do $$
declare f text;
begin
  execute 'revoke execute on function public.create_trip_core(jsonb) from public, anon, authenticated';
  foreach f in array array['create_trip', 'substitute_passenger', 'record_arrival', 'record_return', 'complete_trip'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon', f);
    execute format('grant execute on function public.%I(jsonb) to authenticated', f);
  end loop;
end $$;
