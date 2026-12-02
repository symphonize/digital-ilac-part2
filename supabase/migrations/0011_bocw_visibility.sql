-- The worker list carries the Board registration status, and can be searched by registration number.
create or replace function public.list_persons(p jsonb default '{}') returns jsonb
  language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc), '[]') from (
    select id, ref, name_en, name_te, mobile, occupation, status, created_at, bocw_number, bocw_status, bocw_valid_until from public.persons
    where coalesce(btrim(p ->> 'q'), '') = ''
       or strpos(lower(name_en || ' ' || ref || ' ' || coalesce(mobile, '') || ' ' || coalesce(bocw_number, '')), lower(btrim(p ->> 'q'))) > 0
    order by created_at desc limit 100) x $$;

-- The account setup script records the starting renewal history.
grant select, insert on public.bocw_renewals to service_role;
