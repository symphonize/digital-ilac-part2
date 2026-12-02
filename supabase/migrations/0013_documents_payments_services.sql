-- Document files (uploaded or scanned), registration fee payments, service requests for family members,
-- and a worker list that can be sorted by name.

-- 1. Document files ---------------------------------------------------------------------------
create table public.document_files (
  person_id uuid not null references public.persons (id),
  kind text not null check (kind in ('photo', 'identity', 'address', 'bocw_card')),
  content text not null check (length(content) <= 900000),
  mime text not null,
  file_name text not null check (length(file_name) between 1 and 200),
  source text not null check (source in ('upload', 'scan')),
  at timestamptz not null default now(),
  by_name text,
  primary key (person_id, kind)
);
alter table public.document_files enable row level security;
revoke all on public.document_files from anon, authenticated;
-- The file itself is read only through get_document_file; lists see what was attached, not the content.
grant select (person_id, kind, mime, file_name, source, at, by_name) on public.document_files to authenticated;
create policy document_files_read on public.document_files for select to authenticated
  using (exists (select 1 from public.persons p where p.id = person_id));
grant select, insert, update on public.document_files to service_role;

create function public.store_document_file(p_person uuid, p_kind text, p_data text, p_name text, p_source text) returns void
  language plpgsql security definer set search_path = '' as $$
declare v_mime text := substring(p_data from '^data:([a-z/+.-]+);base64,');
begin
  if v_mime is null or v_mime not in ('image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf') then raise exception 'invalid_value'; end if;
  if length(p_data) > 900000 then raise exception 'file_too_large'; end if;
  insert into public.document_files (person_id, kind, content, mime, file_name, source, by_name)
  select p_person, p_kind, p_data, v_mime, left(coalesce(nullif(btrim(p_name), ''), p_kind), 200), p_source, pr.name_en from public.profiles pr where pr.id = auth.uid()
  on conflict (person_id, kind) do update set content = excluded.content, mime = excluded.mime, file_name = excluded.file_name,
    source = excluded.source, at = now(), by_name = excluded.by_name;
  insert into public.documents (person_id, kind, status) values (p_person, p_kind, 'received')
  on conflict (person_id, kind) do update set status = 'received' where public.documents.status = 'pending';
end $$;
revoke execute on function public.store_document_file(uuid, text, text, text, text) from public, anon, authenticated;

-- The registration desk or supervisor attaches an uploaded or scanned document; receipt is recorded with it.
create function public.attach_document(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons; v_kind text := p ->> 'kind'; v_source text := coalesce(nullif(p ->> 'source', ''), 'upload'); v_status text;
begin
  perform public.require_role('registration', 'supervisor');
  r := public.editable_person((p ->> 'person_id')::uuid);
  if v_kind is null or v_kind not in ('photo', 'identity', 'address', 'bocw_card') or v_source not in ('upload', 'scan') then raise exception 'invalid_value'; end if;
  select status into v_status from public.documents where person_id = r.id and kind = v_kind;
  if v_status = 'verified' then raise exception 'wrong_stage'; end if;
  perform public.store_document_file(r.id, v_kind, p ->> 'data', p ->> 'file_name', v_source);
  perform public.note('document.received', r.id, jsonb_build_object('kind', v_kind, 'from', v_source));
  return '{}';
end $$;

create function public.list_document_files(p jsonb) returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('kind', f.kind, 'mime', f.mime, 'file_name', f.file_name, 'source', f.source, 'at', f.at, 'by_name', f.by_name) order by f.kind), '[]')
  from public.document_files f where f.person_id = (p ->> 'person_id')::uuid $$;

create function public.get_document_file(p jsonb) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare f public.document_files;
begin
  perform public.require_role('registration', 'supervisor');
  select d.* into f from public.document_files d join public.persons x on x.id = d.person_id
    where d.person_id = (p ->> 'person_id')::uuid and d.kind = p ->> 'kind' and x.centre_code = public.my_centre();
  if f.person_id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  return jsonb_build_object('content', f.content, 'mime', f.mime, 'file_name', f.file_name);
end $$;

-- 2. Registration fee ---------------------------------------------------------------------------
create sequence public.payment_ref;
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'PAY-' || lpad(nextval('public.payment_ref')::text, 6, '0'),
  person_id uuid not null references public.persons (id),
  purpose text not null default 'registration' check (purpose in ('registration', 'renewal')),
  amount numeric(10, 2) not null check (amount > 0),
  mode text not null check (mode in ('cash', 'upi')),
  reference text not null check (length(reference) between 3 and 60),
  by_name text, at timestamptz not null default now()
);
alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;
grant select on public.payments to authenticated;
create policy payments_read on public.payments for select to authenticated
  using (public.my_role() in ('registration', 'supervisor', 'worker') and exists (select 1 from public.persons p where p.id = person_id));
grant select, insert on public.payments to service_role;
grant usage on sequence public.payment_ref to service_role;

create function public.add_payment(p_person uuid, p jsonb) returns void
  language plpgsql security definer set search_path = '' as $$
declare v_amount numeric := nullif(btrim(p ->> 'fee_amount'), '')::numeric; v_mode text := p ->> 'fee_mode'; v_ref text := btrim(coalesce(p ->> 'fee_reference', ''));
begin
  if v_mode is null or v_mode not in ('cash', 'upi') then raise exception 'invalid_value'; end if;
  if v_amount is null or v_amount <= 0 or v_amount > 100000 then raise exception 'missing_fields:fee_amount'; end if;
  if length(v_ref) < 3 then raise exception 'missing_fields:fee_reference'; end if;
  insert into public.payments (person_id, purpose, amount, mode, reference, by_name)
  select p_person, coalesce(nullif(p ->> 'fee_purpose', ''), 'registration'), v_amount, v_mode, v_ref, pr.name_en from public.profiles pr where pr.id = auth.uid();
  perform public.note('payment.received', p_person, jsonb_build_object('reason', v_mode || ' ' || v_amount));
end $$;
revoke execute on function public.add_payment(uuid, jsonb) from public, anon, authenticated;

create function public.record_payment(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare r public.persons;
begin
  perform public.require_role('registration', 'supervisor');
  r := public.editable_person((p ->> 'person_id')::uuid);
  perform public.add_payment(r.id, p);
  return '{}';
end $$;

create function public.list_payments(p jsonb) returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) - 'person_id' order by x.at desc), '[]') from public.payments x where x.person_id = (p ->> 'person_id')::uuid $$;

-- 3. Registration with the BOCW card, documents and fee in one step ------------------------------
alter function public.register_person(jsonb) rename to register_person_bocw;
create function public.register_person(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare result jsonb; v_id uuid; k text;
begin
  perform public.require_role('registration', 'supervisor');
  if p ->> 'bocw_status' = 'registered' and coalesce(p ->> 'file_bocw_card', '') = '' and p ->> 'doc_bocw_card' is distinct from 'true' then
    raise exception 'missing_fields:bocw_card';
  end if;
  if coalesce(p ->> 'fee_mode', '') <> '' and length(btrim(coalesce(p ->> 'fee_reference', ''))) < 3 then raise exception 'missing_fields:fee_reference'; end if;
  result := public.register_person_bocw(p);
  v_id := (result ->> 'id')::uuid;
  foreach k in array array['photo', 'identity', 'address', 'bocw_card'] loop
    if coalesce(p ->> ('file_' || k), '') <> '' then perform public.store_document_file(v_id, k, p ->> ('file_' || k), p ->> ('name_' || k), coalesce(nullif(p ->> ('source_' || k), ''), 'upload')); end if;
  end loop;
  if coalesce(p ->> 'fee_mode', '') <> '' and not exists (select 1 from public.payments where person_id = v_id and purpose = 'registration') then
    perform public.add_payment(v_id, p);
  end if;
  return result;
end $$;

-- 4. Service requests for the worker or a family member ------------------------------------------
alter table public.service_requests add column member_id uuid references public.household_members (id);
alter table public.service_requests add column scheme text check (length(scheme) <= 150);

create or replace function public.submit_service_request(p jsonb) returns jsonb
  language plpgsql security definer set search_path = '' as $$
declare v_person public.persons; v_member uuid := nullif(p ->> 'member_id', '')::uuid;
begin
  perform public.require_role('worker');
  select * into v_person from public.persons where user_id = auth.uid();
  if v_person.id is null then raise exception using errcode = 'P0002', message = 'not_found'; end if;
  if v_member is not null and not exists (select 1 from public.household_members where id = v_member and person_id = v_person.id) then
    raise exception using errcode = 'P0002', message = 'not_found';
  end if;
  insert into public.service_requests (person_id, centre_code, kind, details, member_id, scheme)
  values (v_person.id, v_person.centre_code, coalesce(nullif(p ->> 'kind', ''), 'service'), btrim(p ->> 'details'), v_member, nullif(btrim(p ->> 'scheme'), ''));
  perform public.note('request.submitted', v_person.id, jsonb_build_object('kind', coalesce(nullif(p ->> 'kind', ''), 'service')));
  return '{}';
end $$;

create or replace function public.list_requests(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(q) || jsonb_build_object('name_en', x.name_en, 'name_te', x.name_te, 'person_ref', x.ref,
    'member_name', m.name, 'member_relation', m.relation) order by (q.status <> 'open'), q.created_at desc), '[]')
  from public.service_requests q left join public.persons x on x.id = q.person_id left join public.household_members m on m.id = q.member_id $$;

-- 5. The worker list can be sorted by name -------------------------------------------------------
create or replace function public.list_persons(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) - 'ord' order by x.ord), '[]') from (
    select id, ref, name_en, name_te, mobile, occupation, status, created_at, bocw_number, bocw_status, bocw_valid_until,
      row_number() over (order by case when p ->> 'sort' = 'name' then lower(name_en) end, created_at desc) as ord
    from public.persons
    where status <> 'linked' and (coalesce(btrim(p ->> 'q'), '') = ''
       or strpos(lower(name_en || ' ' || ref || ' ' || coalesce(mobile, '') || ' ' || coalesce(bocw_number, '')), lower(btrim(p ->> 'q'))) > 0)
    order by ord limit 100) x $$;

do $$
declare f text;
begin
  foreach f in array array['attach_document', 'list_document_files', 'get_document_file', 'record_payment', 'list_payments', 'submit_service_request', 'list_requests', 'list_persons', 'register_person'] loop
    execute format('revoke execute on function public.%I from public, anon', f);
    execute format('grant execute on function public.%I to authenticated', f);
  end loop;
  execute 'revoke execute on function public.register_person_bocw(jsonb) from public, anon, authenticated';
end $$;
