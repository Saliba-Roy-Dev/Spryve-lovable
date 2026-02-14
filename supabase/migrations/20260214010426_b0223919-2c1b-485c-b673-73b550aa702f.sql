-- Add admin SELECT policy for webhook_events so admins can debug payment issues
CREATE POLICY "Admins can view webhook events"
ON public.webhook_events
FOR SELECT
USING (is_admin(auth.uid()));