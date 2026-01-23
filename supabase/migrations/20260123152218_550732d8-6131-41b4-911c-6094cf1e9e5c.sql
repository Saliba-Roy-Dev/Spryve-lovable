-- Fix inconsistent admin checks in signup_info table
-- Replace has_role() with is_admin() for consistency with canonical admin_users table

DROP POLICY IF EXISTS "Admins can update signup info" ON public.signup_info;

CREATE POLICY "Admins can update signup info"
  ON public.signup_info
  FOR UPDATE
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Fix waitlist table to use is_admin() instead of has_role()
DROP POLICY IF EXISTS "Admins can view all waitlist entries" ON public.waitlist;

CREATE POLICY "Admins can view all waitlist entries"
  ON public.waitlist
  FOR SELECT
  USING (is_admin(auth.uid()));

-- Secure payment_links_view by revoking public access and granting only to authenticated
-- Views inherit from base table RLS when created WITH (security_invoker=on)
-- But payment_links_view was created without this, so we need to handle it

-- First, drop and recreate the view with security_invoker
DROP VIEW IF EXISTS public.payment_links_view;

CREATE VIEW public.payment_links_view
WITH (security_invoker=on) AS
SELECT 
  user_id,
  created_at,
  plan_key,
  order_id
FROM public.payment_links;

-- Grant appropriate access
GRANT SELECT ON public.payment_links_view TO authenticated;
REVOKE ALL ON public.payment_links_view FROM anon;