
-- Drop the broken RESTRICTIVE policies
DROP POLICY IF EXISTS "Admins can view all plans" ON public.plans;
DROP POLICY IF EXISTS "Anon can view active plans" ON public.plans;

-- Recreate as PERMISSIVE policies (default)
CREATE POLICY "Anon can view active plans"
ON public.plans
FOR SELECT
TO anon, authenticated
USING (is_active = true);

CREATE POLICY "Admins can view all plans"
ON public.plans
FOR SELECT
TO authenticated
USING (is_admin(auth.uid()));
