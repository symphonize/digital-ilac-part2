-- The Assistant Labour Officer, the registering officer for construction workers.
-- Run this file on its own, before 0017: a new role value can be used only after it has been saved.
alter type public.app_role add value if not exists 'alo';
