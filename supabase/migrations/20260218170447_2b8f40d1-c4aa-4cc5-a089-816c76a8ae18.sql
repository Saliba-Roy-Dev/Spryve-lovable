
-- The authenticated role needs base table privileges before RLS policies can be evaluated
GRANT UPDATE ON public.contact_settings TO authenticated;
GRANT INSERT ON public.contact_settings TO authenticated;
