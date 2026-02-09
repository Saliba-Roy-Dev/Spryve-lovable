
-- Phase 0: Add soft delete columns
ALTER TABLE programs
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS deleted_by UUID;

ALTER TABLE resources
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS deleted_by UUID;

-- Phase 0: Create admin_audit_logs table
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on admin_audit_logs
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Admin insert policy (admins can log actions)
CREATE POLICY "Admins can insert audit logs"
ON public.admin_audit_logs
FOR INSERT
WITH CHECK (is_admin(( SELECT auth.uid() AS uid)));

-- Admin read policy
CREATE POLICY "Admins can read audit logs"
ON public.admin_audit_logs
FOR SELECT
USING (is_admin(( SELECT auth.uid() AS uid)));

-- Service role full access
CREATE POLICY "Service role full access audit logs"
ON public.admin_audit_logs
FOR ALL
USING (( SELECT auth.role() AS role) = 'service_role'::text)
WITH CHECK (( SELECT auth.role() AS role) = 'service_role'::text);

-- Update get_programs_for_current_user to exclude soft-deleted programs
DROP FUNCTION IF EXISTS public.get_programs_for_current_user();
CREATE OR REPLACE FUNCTION public.get_programs_for_current_user()
RETURNS TABLE (
  archived_at   timestamptz,
  category      text,
  cover_url     text,
  created_at    timestamptz,
  deadline      text,
  description   text,
  id            uuid,
  industry      text,
  is_public     boolean,
  "Link to apply" text,
  location      text,
  logo_url      text,
  name          text,
  short_desc    text,
  slug          text,
  start_date    text,
  sub_industry  text,
  tags          text[],
  tier          public.tier,
  title         text,
  updated_at    timestamptz
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  WITH me AS (
    SELECT (
      EXISTS (
        SELECT 1 FROM public.subscriptions s
        WHERE s.user_id = (SELECT auth.uid())
          AND s.status IN ('active','trialing')
      )
      OR EXISTS (
        SELECT 1 FROM public.profiles pr
        WHERE pr.id = (SELECT auth.uid())
          AND pr.is_premium = true
          AND (pr.premium_until IS NULL OR pr.premium_until > now())
      )
    ) AS is_paid
  )
  SELECT
    p.archived_at,
    p.category,
    p.cover_url,
    p.created_at,
    p.deadline,
    p.description,
    p.id,
    p.industry,
    p.is_public,
    p."Link to apply",
    p.location,
    p.logo_url,
    p.name,
    p.short_desc,
    p.slug,
    p.start_date,
    p.sub_industry,
    p.tags,
    COALESCE(pv.tier, 'free_paid'::public.tier) AS tier,
    p.title,
    p.updated_at
  FROM public.programs p
  LEFT JOIN public.program_visibility pv ON pv.program_id = p.id
  CROSS JOIN me
  WHERE p.archived_at IS NULL
    AND p.deleted_at IS NULL
    AND (
      (COALESCE(pv.tier, 'free_paid'::public.tier) IN ('free_paid'::public.tier, 'both'::public.tier, 'free'::public.tier))
      OR (COALESCE(pv.tier, 'free_paid'::public.tier) = 'paid'::public.tier AND me.is_paid = true)
    )
  ORDER BY p.updated_at DESC;
$$;

-- Update get_all_programs_admin to also show deleted_at/deleted_by
-- (existing admin RPC already returns all programs, no filter needed)

-- Update get_all_resources_admin to exclude soft-deleted from public queries
-- The admin RPC should still return all including deleted for admin management
