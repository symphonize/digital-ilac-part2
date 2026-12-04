-- Documents checked before age and relationship are confirmed, the mobile ending shown for the one-time code at the
-- counselling request, and the records behind a report figure opened without names or counselling content.

create table public.counselling_files (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.household_members (id),
  kind text not null check (kind in ('aadhaar', 'age_proof', 'relationship', 'education')),
  content text not null check (length(content) <= 900000),
  mime text not null,
  file_name text not null check (length(file_name) between 1 and 200),
  by_name text,
  at timestamptz not null default now(),
  unique (member_id, kind)
);
alter table public.counselling_files enable row level security;
revoke all on public.counselling_files from anon, authenticated;
grant select, insert, update on public.counselling_files to service_role;

-- The dependent list carries the last four digits of the worker's mobile, never the whole number.
do $$
declare def text; changed text;
begin
  select pg_get_functiondef(p.oid) into def from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'list_dependents';
  changed := replace(def, 'w.ref as worker_ref', 'w.ref as worker_ref, right(w.mobile, 4) as mobile_last4');
  if changed is null or changed = def then raise exception 'list_dependents not as expected'; end if;
  execute changed;
end $$;

-- A dependent of this centre, for the officers who prepare and run the counselling.
create function public.own_dependent(p_id uuid) returns public.household_members
  language plpgsql security definer set search_path = '' as $$
declare m public.household_members;
begin
  perform public.require_role('registration', 'counsellor');
  select h.* into m from public.household_members h join public.persons w on w.id = h.person_id where h.id = p_id and w.centre_code = public.my_centre();
  if m.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return m;
end $$;

create function public.add_counselling_file(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare m public.household_members; v_data text := coalesce(p ->> 'evidence_file', ''); v_mime text;
begin
  m := public.own_dependent(nullif(p ->> 'member_id', '')::uuid);
  v_mime := substring(v_data from '^data:(image/(?:jpeg|png|webp)|application/pdf);base64,');
  if v_data = '' then raise exception 'missing_fields:evidence_file'; end if;
  if v_mime is null then raise exception 'invalid_file'; end if;
  if length(v_data) > 900000 then raise exception 'file_too_large'; end if;
  insert into public.counselling_files (member_id, kind, content, mime, file_name, by_name)
  select m.id, p ->> 'kind', v_data, v_mime, left(coalesce(nullif(btrim(p ->> 'evidence_name'), ''), 'document'), 200), x.name_en from public.profiles x where x.id = auth.uid()
  on conflict (member_id, kind) do update set content = excluded.content, mime = excluded.mime, file_name = excluded.file_name, by_name = excluded.by_name, at = now();
  perform public.note('counselling.document_added', m.person_id, jsonb_build_object('reason', p ->> 'kind'));
  return '{}';
end $$;

-- What is on file for the dependent: documents added for counselling and those on the worker's registration.
create function public.list_member_files(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare m public.household_members;
begin
  m := public.own_dependent(nullif(p ->> 'member_id', '')::uuid);
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.source, x.kind), '[]') from (
    select 'counselling' as source, f.kind, f.file_name, f.by_name, f.at from public.counselling_files f where f.member_id = m.id
    union all
    select 'worker', d.kind, d.file_name, d.by_name, d.at from public.document_files d where d.person_id = m.person_id) x);
end $$;

create function public.get_member_file(p jsonb) returns jsonb
  language plpgsql volatile security definer set search_path = '' as $$
declare m public.household_members; v_content text; v_mime text; v_name text;
begin
  m := public.own_dependent(nullif(p ->> 'member_id', '')::uuid);
  if p ->> 'source' = 'worker' then
    select d.content, d.mime, d.file_name into v_content, v_mime, v_name from public.document_files d where d.person_id = m.person_id and d.kind = p ->> 'kind';
  else
    select f.content, f.mime, f.file_name into v_content, v_mime, v_name from public.counselling_files f where f.member_id = m.id and f.kind = p ->> 'kind';
  end if;
  if v_content is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  perform public.note('counselling.document_viewed', m.person_id, jsonb_build_object('reason', p ->> 'kind'));
  return jsonb_build_object('content', v_content, 'mime', v_mime, 'file_name', v_name);
end $$;

-- The dependent of a case, so its pages can show the documents.
create function public.case_member(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('counsellor');
  return (select jsonb_build_object('member_id', c.member_id) from public.counselling_cases c where c.id = (p ->> 'case_id')::uuid and c.centre_code = public.my_centre());
end $$;

-- The record behind a line of a report. References, stages and dates only: no names, advice or notes.
create function public.record_detail(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare v_ref text := btrim(split_part(coalesce(p ->> 'ref', ''), ' / ', 1)); v_centres text[];
begin
  perform public.require_role('district', 'supervisor');
  select array_agg(code) into v_centres from public.centres where case when public.my_role() = 'district' then district = public.my_district() else code = public.my_centre() end;
  return jsonb_build_object(
    'welfare', (select jsonb_build_object('ref', r.ref, 'centre', r.centre_code, 'scheme', r.scheme, 'department', r.department, 'status', r.status, 'raised', r.created_at, 'due', r.due_at)
      from public.referrals r where r.ref = v_ref and r.centre_code = any (v_centres)),
    'cases', (select coalesce(jsonb_agg(jsonb_build_object('ref', c.ref, 'member_ref', c.member_ref, 'worker_ref', c.worker_ref, 'centre', c.centre_code, 'status', c.status, 'opened', c.opened_at,
        'sessions', (select count(*) from public.appointments a where a.case_id = c.id and a.status = 'attended'),
        'referrals', (select coalesce(jsonb_agg(jsonb_build_object('kind', r.kind, 'institution', r.institution, 'programme', r.programme, 'status', r.status, 'validation', r.validation, 'applied_on', r.applied_on, 'verified_at', r.verified_at) order by r.created_at), '[]') from public.case_referrals r where r.case_id = c.id),
        'actions', (select coalesce(jsonb_agg(jsonb_build_object('title', m.title, 'status', m.status, 'due', coalesce(m.follow_up, m.planned_on)) order by m.position), '[]') from public.milestones m where m.case_id = c.id)) order by c.ref), '[]')
      from public.counselling_cases c where (c.ref = v_ref or c.member_ref = v_ref) and c.centre_code = any (v_centres)));
end $$;

do $$
declare f text;
begin
  execute 'revoke execute on function public.own_dependent(uuid) from public, anon, authenticated';
  foreach f in array array['add_counselling_file', 'list_member_files', 'get_member_file', 'case_member', 'record_detail'] loop
    execute format('revoke execute on function public.%I(jsonb) from public, anon', f);
    execute format('grant execute on function public.%I(jsonb) to authenticated', f);
  end loop;
end $$;
