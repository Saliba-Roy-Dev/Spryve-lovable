-- Grant table-level privileges to authenticated and anon roles
-- Without these, RLS policies cannot be evaluated and all operations are blocked
GRANT SELECT, INSERT, UPDATE, DELETE ON public.templates TO authenticated;
GRANT SELECT ON public.templates TO anon;