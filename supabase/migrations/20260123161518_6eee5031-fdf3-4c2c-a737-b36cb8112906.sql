-- Drop the restrictive SELECT policy
DROP POLICY IF EXISTS "Authenticated users can check own admin status" ON public.admin_users;

-- Create a better SELECT policy that allows:
-- 1. Users to check their own admin status
-- 2. Super admins to see all admin users
CREATE POLICY "Users can check own or super_admins can view all"
  ON public.admin_users
  FOR SELECT
  USING (
    user_id = (SELECT auth.uid()) 
    OR can_manage_admins((SELECT auth.uid()))
  );