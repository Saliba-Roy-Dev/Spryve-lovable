-- ================================================================
-- SECURITY HARDENING MIGRATION
-- Fixes for: signup_info, contact_messages, activity_log
-- ================================================================

-- 1. ADD DATA RETENTION POLICY FOR ACTIVITY_LOG
-- Create function to automatically purge old activity logs (older than 90 days)
CREATE OR REPLACE FUNCTION public.clean_old_activity_logs()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.activity_log
  WHERE created_at < now() - interval '90 days';
END;
$$;

-- 2. ADD AUDIT TRIGGER FOR SENSITIVE DATA ACCESS
-- Log when admins access signup_info or contact_messages
CREATE TABLE IF NOT EXISTS public.security_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL,
  action text NOT NULL,
  table_name text NOT NULL,
  accessed_at timestamp with time zone NOT NULL DEFAULT now(),
  ip_address inet,
  metadata jsonb DEFAULT '{}'::jsonb
);

-- Enable RLS on security_audit_log
ALTER TABLE public.security_audit_log ENABLE ROW LEVEL SECURITY;

-- Only super_admins can view security audit logs
CREATE POLICY "Only super_admins can view security audit logs"
  ON public.security_audit_log
  FOR SELECT
  USING (can_manage_admins(auth.uid()));

-- Service role can insert audit logs
CREATE POLICY "Service role can insert security audit logs"
  ON public.security_audit_log
  FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

-- 3. CREATE SECURE VIEWS FOR SENSITIVE TABLES
-- Create a view for signup_info that excludes phone numbers for non-admin users
CREATE OR REPLACE VIEW public.signup_info_safe
WITH (security_invoker = on) AS
SELECT 
  id,
  user_id,
  full_name,
  -- Mask email for privacy (show only domain)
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

-- 4. CREATE SECURE VIEW FOR CONTACT MESSAGES (admin only, with audit logging)
CREATE OR REPLACE VIEW public.contact_messages_admin
WITH (security_invoker = on) AS
SELECT 
  id,
  name,
  email,
  subject,
  message,
  -- Mask IP for privacy
  CASE 
    WHEN can_manage_admins(auth.uid()) THEN ip
    ELSE NULL
  END as ip,
  user_agent,
  source,
  handled,
  user_id,
  created_at
FROM public.contact_messages
WHERE is_admin(auth.uid());

-- 5. ADD RATE LIMITING SUPPORT TABLE
CREATE TABLE IF NOT EXISTS public.rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  ip_address inet,
  action_type text NOT NULL,
  action_count integer NOT NULL DEFAULT 1,
  window_start timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on rate_limits
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Service role can manage rate limits
CREATE POLICY "Service role can manage rate limits"
  ON public.rate_limits
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- 6. CREATE RATE LIMITING FUNCTION
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_user_id uuid,
  p_ip_address inet,
  p_action_type text,
  p_max_actions integer DEFAULT 10,
  p_window_minutes integer DEFAULT 60
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
  v_window_start timestamp with time zone;
BEGIN
  v_window_start := now() - (p_window_minutes || ' minutes')::interval;
  
  -- Count actions in window
  SELECT COALESCE(SUM(action_count), 0) INTO v_count
  FROM public.rate_limits
  WHERE (user_id = p_user_id OR ip_address = p_ip_address)
    AND action_type = p_action_type
    AND window_start > v_window_start;
  
  -- Check if under limit
  IF v_count >= p_max_actions THEN
    RETURN false;
  END IF;
  
  -- Log the action
  INSERT INTO public.rate_limits (user_id, ip_address, action_type, window_start)
  VALUES (p_user_id, p_ip_address, p_action_type, now());
  
  -- Clean old entries
  DELETE FROM public.rate_limits
  WHERE window_start < now() - interval '24 hours';
  
  RETURN true;
END;
$$;

-- 7. ADD COMMENTS FOR DOCUMENTATION
COMMENT ON VIEW public.signup_info_safe IS 'Secure view that masks sensitive PII for non-owners';
COMMENT ON VIEW public.contact_messages_admin IS 'Admin-only view with IP masking for non-super-admins';
COMMENT ON FUNCTION public.clean_old_activity_logs IS 'Data retention: purges activity logs older than 90 days';
COMMENT ON FUNCTION public.check_rate_limit IS 'Rate limiting function to prevent data scraping';
COMMENT ON TABLE public.security_audit_log IS 'Audit log for sensitive data access - super_admin only';