-- Fix activity_log RLS policies
-- The current policy only targets 'anon' role which is incorrect

-- Drop the existing confusing policy
DROP POLICY IF EXISTS "anon_select_activity_log" ON public.activity_log;

-- Create proper SELECT policy for authenticated users
-- Users can only view their own activity, admins can view all
CREATE POLICY "Users view own activity or admins view all"
ON public.activity_log
FOR SELECT
TO authenticated
USING (
  actor = (SELECT auth.uid())
  OR is_admin((SELECT auth.uid()))
);