
-- Clean up: drop ALL overloads, then recreate with proper search_path and paid-user logic

-- Drop all overloads
DROP FUNCTION IF EXISTS public.get_programs_for_current_user();
DROP FUNCTION IF EXISTS public.get_resources_for_current_user();
DROP FUNCTION IF EXISTS public.get_resources_for_current_user(text);
DROP FUNCTION IF EXISTS public.get_resources_for_current_user(text[]);

-- ============ PROGRAMS ============
CREATE OR REPLACE FUNCTION public.get_programs_for_current_user()
RETURNS TABLE(
  archived_at timestamptz,
  category text,
  cover_url text,
  created_at timestamptz,
  deadline text,
  description text,
  id uuid,
  industry text,
  is_public boolean,
  "Link to apply" text,
  location text,
  logo_url text,
  name text,
  short_desc text,
  slug text,
  start_date text,
  sub_industry text,
  tags text[],
  tier public.tier,
  title text,
  updated_at timestamptz
)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  WITH me AS (
    SELECT (
      EXISTS (
        SELECT 1 FROM public.subscriptions s
        WHERE s.user_id = (SELECT auth.uid())
          AND s.status IN ('active','trialing')
          AND (s.next_billing_at IS NULL OR s.next_billing_at > now())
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
    p.archived_at, p.category, p.cover_url, p.created_at, p.deadline,
    p.description, p.id, p.industry, p.is_public, p."Link to apply",
    p.location, p.logo_url, p.name, p.short_desc, p.slug,
    p.start_date, p.sub_industry, p.tags,
    COALESCE(pv.tier, 'free_paid'::public.tier) AS tier,
    p.title, p.updated_at
  FROM public.programs p
  LEFT JOIN public.program_visibility pv ON pv.program_id = p.id
  CROSS JOIN me
  WHERE p.archived_at IS NULL
    AND p.deleted_at IS NULL
    AND (
      -- Public items: visible to everyone based on tier
      (p.is_public = true AND COALESCE(pv.tier, 'free_paid'::public.tier) IN ('free_paid','both','free'))
      -- Paid-tier items: visible to paid users (even if is_public = false)
      OR (COALESCE(pv.tier, 'free_paid'::public.tier) IN ('paid','both') AND me.is_paid = true)
    )
  ORDER BY p.updated_at DESC;
$$;

-- ============ RESOURCES (no args) ============
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user()
RETURNS SETOF public.resources
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  WITH me AS (
    SELECT (
      EXISTS (
        SELECT 1 FROM public.subscriptions s
        WHERE s.user_id = (SELECT auth.uid())
          AND s.status IN ('active','trialing')
          AND (s.next_billing_at IS NULL OR s.next_billing_at > now())
      )
      OR EXISTS (
        SELECT 1 FROM public.profiles pr
        WHERE pr.id = (SELECT auth.uid())
          AND pr.is_premium = true
          AND (pr.premium_until IS NULL OR pr.premium_until > now())
      )
    ) AS is_paid
  )
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  CROSS JOIN me
  WHERE r.archived_at IS NULL
    AND r.deleted_at IS NULL
    AND (
      (r.is_public = true AND COALESCE(rv.tier, 'free_paid'::public.tier) IN ('free_paid','both','free'))
      OR (COALESCE(rv.tier, 'free_paid'::public.tier) IN ('paid','both') AND me.is_paid = true)
    )
  ORDER BY r.created_at DESC;
$$;

-- ============ RESOURCES (p_industry text) ============
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(p_industry text DEFAULT NULL)
RETURNS SETOF public.resources
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  WITH me AS (
    SELECT (
      EXISTS (
        SELECT 1 FROM public.subscriptions s
        WHERE s.user_id = (SELECT auth.uid())
          AND s.status IN ('active','trialing')
          AND (s.next_billing_at IS NULL OR s.next_billing_at > now())
      )
      OR EXISTS (
        SELECT 1 FROM public.profiles pr
        WHERE pr.id = (SELECT auth.uid())
          AND pr.is_premium = true
          AND (pr.premium_until IS NULL OR pr.premium_until > now())
      )
    ) AS is_paid
  )
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  CROSS JOIN me
  WHERE r.archived_at IS NULL
    AND r.deleted_at IS NULL
    AND (
      (r.is_public = true AND COALESCE(rv.tier, 'free_paid'::public.tier) IN ('free_paid','both','free'))
      OR (COALESCE(rv.tier, 'free_paid'::public.tier) IN ('paid','both') AND me.is_paid = true)
    )
    AND (p_industry IS NULL OR r.industry = p_industry)
  ORDER BY r.created_at DESC;
$$;

-- ============ RESOURCES (p_industries text[]) ============
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(p_industries text[] DEFAULT NULL)
RETURNS SETOF public.resources
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  WITH me AS (
    SELECT (
      EXISTS (
        SELECT 1 FROM public.subscriptions s
        WHERE s.user_id = (SELECT auth.uid())
          AND s.status IN ('active','trialing')
          AND (s.next_billing_at IS NULL OR s.next_billing_at > now())
      )
      OR EXISTS (
        SELECT 1 FROM public.profiles pr
        WHERE pr.id = (SELECT auth.uid())
          AND pr.is_premium = true
          AND (pr.premium_until IS NULL OR pr.premium_until > now())
      )
    ) AS is_paid
  )
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  CROSS JOIN me
  WHERE r.archived_at IS NULL
    AND r.deleted_at IS NULL
    AND (
      (r.is_public = true AND COALESCE(rv.tier, 'free_paid'::public.tier) IN ('free_paid','both','free'))
      OR (COALESCE(rv.tier, 'free_paid'::public.tier) IN ('paid','both') AND me.is_paid = true)
    )
    AND (p_industries IS NULL OR r.industries && p_industries)
  ORDER BY r.created_at DESC;
$$;
