-- Newer Supabase projects do not grant table access automatically. The account setup script
-- (secret key) needs to write centres and profiles. Nothing else is opened.
grant usage on schema public to service_role;
grant select, insert, update on public.centres, public.profiles to service_role;
