-- Drop overly permissive policies
DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON public.newsletter_subscribers;
DROP POLICY IF EXISTS "Admin audit log insertable" ON public.admin_audit_log;

-- Create proper newsletter subscription policy (only insert, not update/delete)
CREATE POLICY "Anyone can subscribe to newsletter" ON public.newsletter_subscribers 
FOR INSERT WITH CHECK (is_subscribed = true);

-- Admin audit log should only be insertable by authenticated users
CREATE POLICY "Authenticated users can insert audit logs" ON public.admin_audit_log 
FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);