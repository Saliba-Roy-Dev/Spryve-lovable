
-- Remove overly permissive user UPDATE policy on subscriptions
DROP POLICY IF EXISTS "Users can update their own subscriptions" ON public.subscriptions;

-- Allow service role to update subscriptions (edge functions use service role)
CREATE POLICY "Service role can update subscriptions"
ON public.subscriptions FOR UPDATE
TO service_role
USING (true)
WITH CHECK (true);

-- Allow admins to update subscriptions
CREATE POLICY "Admins can update subscriptions"
ON public.subscriptions FOR UPDATE
TO authenticated
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));
