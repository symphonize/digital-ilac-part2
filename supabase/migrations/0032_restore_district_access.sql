-- Referral and report permissions are checked as the signed-in person, so that person must be able to run
-- my_district(). 0030_knowledge_abac_validity_district.sql takes that away; this gives it back. Run it after that script.
grant execute on function public.my_district() to authenticated;
