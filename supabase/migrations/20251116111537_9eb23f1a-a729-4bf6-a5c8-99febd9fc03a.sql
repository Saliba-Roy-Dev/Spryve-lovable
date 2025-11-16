-- =====================================================
-- ROLE-BASED ADMIN PERMISSIONS & AUDIT LOGGING
-- =====================================================

-- 1) Create admin role enum
CREATE TYPE public.admin_role AS ENUM ('super_admin', 'editor', 'viewer');

-- 2) Update admin_users table to use the enum
ALTER TABLE public.admin_users ALTER COLUMN role DROP DEFAULT;
ALTER TABLE public.admin_users ALTER COLUMN role TYPE admin_role USING 
  CASE 
    WHEN role = 'admin' THEN 'super_admin'::admin_role
    ELSE 'viewer'::admin_role
  END;
ALTER TABLE public.admin_users ALTER COLUMN role SET DEFAULT 'viewer'::admin_role;

-- 3) Create permission check functions
CREATE OR REPLACE FUNCTION public.can_manage_admins(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = $1
      AND admin_users.role = 'super_admin'::admin_role
  );
$$;

CREATE OR REPLACE FUNCTION public.can_edit_content(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = $1
      AND admin_users.role IN ('super_admin'::admin_role, 'editor'::admin_role)
  );
$$;

CREATE OR REPLACE FUNCTION public.can_view_admin(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = $1
  );
$$;

-- 4) Update RLS policies on admin_users
DROP POLICY IF EXISTS "admin_users_select_admins_only" ON public.admin_users;
DROP POLICY IF EXISTS "admin_users_write_admins_only" ON public.admin_users;

CREATE POLICY "admin_users_select_admins_only"
ON public.admin_users
FOR SELECT
USING (can_view_admin(auth.uid()));

CREATE POLICY "admin_users_write_admins_only"
ON public.admin_users
FOR ALL
USING (can_manage_admins(auth.uid()))
WITH CHECK (can_manage_admins(auth.uid()));

-- 5) Update content management policies to use granular permissions
DROP POLICY IF EXISTS "Admins can manage programs" ON public.programs;
CREATE POLICY "Admins can manage programs"
ON public.programs
FOR ALL
USING (can_edit_content(auth.uid()))
WITH CHECK (can_edit_content(auth.uid()));

DROP POLICY IF EXISTS "Admins can manage resources" ON public.resources;
CREATE POLICY "Admins can manage resources"
ON public.resources
FOR ALL
USING (can_edit_content(auth.uid()))
WITH CHECK (can_edit_content(auth.uid()));

DROP POLICY IF EXISTS "Admins can manage banners" ON public.banners;
CREATE POLICY "Admins can manage banners"
ON public.banners
FOR ALL
USING (can_edit_content(auth.uid()))
WITH CHECK (can_edit_content(auth.uid()));

DROP POLICY IF EXISTS "Admins can manage contact settings" ON public.contact_settings;
CREATE POLICY "Admins can manage contact settings"
ON public.contact_settings
FOR ALL
USING (can_edit_content(auth.uid()))
WITH CHECK (can_edit_content(auth.uid()));

DROP POLICY IF EXISTS "Admins can manage payment settings" ON public.payment_integration_settings;
CREATE POLICY "Admins can manage payment settings"
ON public.payment_integration_settings
FOR ALL
USING (can_manage_admins(auth.uid()))
WITH CHECK (can_manage_admins(auth.uid()));

-- 6) Update is_admin to use can_view_admin
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT can_view_admin($1);
$$;

-- 7) Add function to log admin actions
CREATE OR REPLACE FUNCTION public.log_admin_action(
  p_action text,
  p_subject_type text,
  p_subject_id uuid,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.activity_log (actor, action, subject_type, subject_id, metadata)
  VALUES (auth.uid(), p_action, p_subject_type, p_subject_id, p_metadata);
END;
$$;