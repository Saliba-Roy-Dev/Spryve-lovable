
-- Fix: rls_policy_overview view defaults to security definer because it lacks security_invoker=on
CREATE OR REPLACE VIEW public.rls_policy_overview
WITH (security_invoker = on)
AS
SELECT schemaname,
    tablename,
    policyname,
    cmd,
    roles,
    (qual IS NOT NULL) AS has_using,
    (with_check IS NOT NULL) AS has_check
FROM pg_policies
WHERE schemaname = ANY (ARRAY['public'::name, 'storage'::name, 'realtime'::name]);
