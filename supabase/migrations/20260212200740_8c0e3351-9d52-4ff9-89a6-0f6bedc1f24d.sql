
-- Fix signup_info RLS: restrict all policies to authenticated users only

-- Drop and recreate UPDATE policy (currently allows anon role)
DROP POLICY IF EXISTS "Update by admin or owner" ON public.signup_info;
CREATE POLICY "Update by admin or owner" ON public.signup_info
  FOR UPDATE TO authenticated
  USING (is_admin(auth.uid()) OR auth.uid() = user_id)
  WITH CHECK (is_admin(auth.uid()) OR auth.uid() = user_id);

-- Drop and recreate DELETE policy (currently allows public/anon)
DROP POLICY IF EXISTS "Users can delete their own signup info" ON public.signup_info;
CREATE POLICY "Users can delete their own signup info" ON public.signup_info
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Drop and recreate INSERT policy (currently allows public/anon)
DROP POLICY IF EXISTS "Users can only create their own signup info" ON public.signup_info;
CREATE POLICY "Users can only create their own signup info" ON public.signup_info
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Add explicit admin SELECT policy so admins can read all signup info
CREATE POLICY "Admins can read all signup info" ON public.signup_info
  FOR SELECT TO authenticated
  USING (is_admin(auth.uid()));
