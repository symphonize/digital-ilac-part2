-- Identity, jurisdiction and audit. Every table has row-level security on.

create type public.app_role as enum (
  'admin', 'registration', 'supervisor', 'facilitation', 'department', 'district',
  'employment', 'employer', 'training', 'counsellor', 'publisher', 'restricted', 'worker'
);

create table public.centres (
  code text primary key,
  name_en text not null,
  name_te text not null,
  district text not null
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null,
  name_en text not null,
  name_te text not null,
  centre_code text references public.centres (code),
  district text,
  active boolean not null default true
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid not null default auth.uid(),
  action text not null,
  detail jsonb not null default '{}'
);

alter table public.centres enable row level security;
alter table public.profiles enable row level security;
alter table public.audit_log enable row level security;

-- security definer: a policy on profiles cannot query profiles directly without recursing.
create function public.my_role() returns public.app_role
  language sql stable security definer set search_path = ''
  as $$ select role from public.profiles where id = auth.uid() and active $$;

create policy centres_read on public.centres for select to authenticated
  using (public.my_role() is not null);

create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.my_role() = 'admin');

create policy audit_insert on public.audit_log for insert to authenticated
  with check (actor = auth.uid() and public.my_role() is not null);

create policy audit_read on public.audit_log for select to authenticated
  using (actor = auth.uid() or public.my_role() = 'admin');

-- Table privileges: nothing for anonymous callers; the audit log is append-only.
revoke all on public.centres, public.profiles, public.audit_log from anon, authenticated;
grant select on public.centres, public.profiles, public.audit_log to authenticated;
grant insert (action, detail) on public.audit_log to authenticated;
revoke execute on function public.my_role() from public, anon;
grant execute on function public.my_role() to authenticated;
