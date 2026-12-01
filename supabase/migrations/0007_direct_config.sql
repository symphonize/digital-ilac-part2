-- One Administrator serves every district and changes rules directly: no second approval.
-- Each change is still saved as a new version with who made it and when.
create function public.apply_config() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  update public.config_versions set status = 'retired' where key = new.key and status = 'active';
  update public.config_versions set status = 'active', decided_by = new.created_by, decided_by_name = new.created_by_name, decided_at = now() where id = new.id;
  return null;
end $$;
create trigger apply_config after insert on public.config_versions
  for each row when (new.status = 'draft') execute function public.apply_config();
revoke execute on function public.apply_config() from public, anon, authenticated;

-- Changes still waiting for approval take effect now.
do $$
declare d record;
begin
  for d in select id, key from public.config_versions where status = 'draft' loop
    update public.config_versions set status = 'retired' where key = d.key and status = 'active';
    update public.config_versions set status = 'active', decided_by = created_by, decided_by_name = created_by_name, decided_at = now() where id = d.id;
  end loop;
end $$;

drop function public.decide_config(jsonb);
