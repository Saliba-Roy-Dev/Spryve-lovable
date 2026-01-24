-- =====================================================
-- SECURITY FIX: Address all error-level security issues
-- =====================================================

-- 1. FIX: contact_settings - Restrict to authenticated users only
-- Drop the overly permissive public policy
DROP POLICY IF EXISTS "Anyone can view contact settings" ON public.contact_settings;

-- Add policy for authenticated users to read contact settings
CREATE POLICY "Authenticated users can view contact settings"
ON public.contact_settings
FOR SELECT
TO authenticated
USING (true);

-- 2. FIX: Recreate signup_info_safe view with proper security
-- The view already has security_invoker=on but let's ensure it's correctly defined
DROP VIEW IF EXISTS public.signup_info_safe;

CREATE VIEW public.signup_info_safe
WITH (security_invoker = on) AS
SELECT 
  id,
  user_id,
  full_name,
  -- Mask email for privacy (show only domain for non-owners)
  CASE 
    WHEN auth.uid() = user_id OR is_admin(auth.uid()) 
    THEN email 
    ELSE regexp_replace(email, '^[^@]+', '***') 
  END as email,
  age,
  country,
  country_other,
  -- Phone is only visible to self or admin
  CASE 
    WHEN auth.uid() = user_id OR is_admin(auth.uid()) 
    THEN phone 
    ELSE NULL 
  END as phone,
  industry,
  industry_other,
  startup_name,
  brief,
  created_at
FROM public.signup_info
WHERE auth.uid() = user_id OR is_admin(auth.uid());

-- 3. FIX: Recreate contact_messages_admin view with proper security
DROP VIEW IF EXISTS public.contact_messages_admin;

CREATE VIEW public.contact_messages_admin
WITH (security_invoker = on) AS
SELECT 
  id,
  name,
  email,
  subject,
  message,
  source,
  user_agent,
  -- Mask IP for non-super-admins
  CASE 
    WHEN can_manage_admins(auth.uid()) 
    THEN ip 
    ELSE NULL 
  END as ip,
  handled,
  user_id,
  created_at
FROM public.contact_messages
WHERE is_admin(auth.uid());

-- 4. FIX: Recreate payment_links_view with proper security
DROP VIEW IF EXISTS public.payment_links_view;

CREATE VIEW public.payment_links_view
WITH (security_invoker = on) AS
SELECT 
  user_id,
  order_id,
  plan_key,
  created_at
FROM public.payment_links
WHERE auth.uid() = user_id OR is_admin(auth.uid());

-- 5. Add comments for documentation
COMMENT ON VIEW public.signup_info_safe IS 'Secure view that masks sensitive PII for non-owners. Uses security_invoker to respect base table RLS.';
COMMENT ON VIEW public.contact_messages_admin IS 'Admin-only view with IP masking for non-super-admins. Uses security_invoker.';
COMMENT ON VIEW public.payment_links_view IS 'Secure view for payment links - users see own, admins see all. Uses security_invoker.';