-- Fix signup_info INSERT policy to restrict to own user_id
DROP POLICY IF EXISTS "Authenticated users can create signup info" ON public.signup_info;

CREATE POLICY "Users can only create their own signup info"
ON public.signup_info
FOR INSERT
WITH CHECK (auth.uid() = user_id);