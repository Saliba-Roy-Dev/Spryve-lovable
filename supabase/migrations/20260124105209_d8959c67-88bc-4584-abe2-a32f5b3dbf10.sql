-- Fix contact_messages_admin view to use security_invoker=on
-- This ensures the view respects base table RLS policies

-- Drop and recreate with security_invoker
DROP VIEW IF EXISTS public.contact_messages_admin;

CREATE VIEW public.contact_messages_admin
WITH (security_invoker = on) AS
SELECT 
    id,
    name,
    email,
    subject,
    message,
    CASE
        WHEN can_manage_admins(auth.uid()) THEN ip
        ELSE NULL::inet
    END AS ip,
    user_agent,
    source,
    handled,
    user_id,
    created_at
FROM public.contact_messages
WHERE is_admin(auth.uid());

-- Grant appropriate permissions
GRANT SELECT ON public.contact_messages_admin TO authenticated;

-- Note: contact_settings is intentionally public as it contains business contact information
-- (phone, email, address) that needs to be displayed on the public contact page.
-- This is standard practice for business websites.