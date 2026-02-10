
-- ============================================================
-- 1. Fix RLS policies to hide trashed items from non-admins
-- ============================================================

-- Resources: drop existing public SELECT policy and recreate with deleted_at filter
DROP POLICY IF EXISTS "Public or authenticated users can view resources" ON public.resources;

CREATE POLICY "Public or authenticated users can view resources"
ON public.resources
FOR SELECT
USING (
  (deleted_at IS NULL AND ((is_public = true) OR (auth.uid() IS NOT NULL)))
  OR can_edit_content(auth.uid())
);

-- Programs: drop existing public SELECT policy and recreate with deleted_at filter
DROP POLICY IF EXISTS "Authenticated users can view all programs" ON public.programs;

CREATE POLICY "Authenticated users can view all programs"
ON public.programs
FOR SELECT
USING (
  (deleted_at IS NULL AND ((is_public = true) OR (auth.uid() IS NOT NULL)))
  OR can_edit_content(auth.uid())
);

-- ============================================================
-- 2. Update get_resources_for_current_user RPCs to filter deleted_at
-- ============================================================

-- Overload 1: no params
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user()
 RETURNS SETOF resources
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $$
  WITH me AS (
    SELECT EXISTS (
      SELECT 1 FROM public.subscriptions s
      WHERE s.user_id = auth.uid()
        AND s.status = 'active'
    ) as is_paid
  )
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  CROSS JOIN me
  WHERE
    r.archived_at IS NULL
    AND r.deleted_at IS NULL
    AND (
      COALESCE(rv.tier, 'free_paid') = 'free_paid'
      OR (rv.tier = 'paid' AND me.is_paid = true)
    )
  ORDER BY r.created_at DESC;
$$;

-- Overload 2: p_industries text[]
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(p_industries text[] DEFAULT NULL::text[])
 RETURNS SETOF resources
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $$
  WITH me AS (
    SELECT (
      EXISTS (
        SELECT 1 FROM public.subscriptions s
        WHERE s.user_id = auth.uid()
          AND s.status IN ('active', 'trialing')
          AND (s.next_billing_at IS NULL OR s.next_billing_at > now())
      )
      OR
      EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid()
          AND p.is_premium = true
          AND (p.premium_until IS NULL OR p.premium_until > now())
      )
    ) as is_paid
  )
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  CROSS JOIN me
  WHERE
    r.archived_at IS NULL
    AND r.deleted_at IS NULL
    AND (COALESCE(rv.tier, 'free_paid'::tier) = 'free_paid'::tier
    OR (COALESCE(rv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true))
    AND (p_industries IS NULL OR r.industries && p_industries)
  ORDER BY r.created_at DESC;
$$;

-- Overload 3: p_industry text
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(p_industry text DEFAULT NULL::text)
 RETURNS SETOF resources
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $$
  WITH me AS (
    SELECT EXISTS (
      SELECT 1 FROM public.subscriptions s
      WHERE s.user_id = auth.uid()
        AND s.status = 'active'
    ) as is_paid
  )
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  CROSS JOIN me
  WHERE
    r.archived_at IS NULL
    AND r.deleted_at IS NULL
    AND (COALESCE(rv.tier, 'free_paid'::tier) = 'free_paid'::tier
    OR (COALESCE(rv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true))
    AND (p_industry IS NULL OR r.industry = p_industry)
  ORDER BY r.created_at DESC;
$$;
