
-- Fix: Paid users must see paid-tier content even if is_public = false
-- The is_user_paid() function already exists and checks subscription/premium status

-- ============ PROGRAMS ============
DROP FUNCTION IF EXISTS public.get_programs_for_current_user();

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
AS $$
  SELECT
    p.archived_at, p.category, p.cover_url, p.created_at, p.deadline,
    p.description, p.id, p.industry, p.is_public, p."Link to apply",
    p.location, p.logo_url, p.name, p.short_desc, p.slug,
    p.start_date, p.sub_industry, p.tags,
    COALESCE(pv.tier, 'free_paid'::public.tier) AS tier,
    p.title, p.updated_at
  FROM public.programs p
  LEFT JOIN public.program_visibility pv ON pv.program_id = p.id
  WHERE p.archived_at IS NULL
    AND p.deleted_at IS NULL
    AND (
      p.is_public = true
      OR (
        COALESCE(pv.tier, 'free_paid'::public.tier) IN ('paid', 'both')
        AND public.is_user_paid()
      )
    )
  ORDER BY p.created_at DESC;
$$;

-- ============ RESOURCES (no args) ============
DROP FUNCTION IF EXISTS public.get_resources_for_current_user();
DROP FUNCTION IF EXISTS public.get_resources_for_current_user(text);
DROP FUNCTION IF EXISTS public.get_resources_for_current_user(text[]);

CREATE OR REPLACE FUNCTION public.get_resources_for_current_user()
RETURNS SETOF public.resources
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  WHERE r.archived_at IS NULL
    AND r.deleted_at IS NULL
    AND (
      r.is_public = true
      OR (
        COALESCE(rv.tier, 'free_paid'::public.tier) IN ('paid', 'both')
        AND public.is_user_paid()
      )
    )
  ORDER BY r.created_at DESC;
$$;

-- ============ RESOURCES (p_industry text) ============
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(p_industry text DEFAULT NULL)
RETURNS SETOF public.resources
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  WHERE r.archived_at IS NULL
    AND r.deleted_at IS NULL
    AND (
      r.is_public = true
      OR (
        COALESCE(rv.tier, 'free_paid'::public.tier) IN ('paid', 'both')
        AND public.is_user_paid()
      )
    )
    AND (p_industry IS NULL OR r.industry = p_industry)
  ORDER BY r.created_at DESC;
$$;

-- ============ RESOURCES (p_industries text[]) ============
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(p_industries text[] DEFAULT NULL)
RETURNS SETOF public.resources
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  WHERE r.archived_at IS NULL
    AND r.deleted_at IS NULL
    AND (
      r.is_public = true
      OR (
        COALESCE(rv.tier, 'free_paid'::public.tier) IN ('paid', 'both')
        AND public.is_user_paid()
      )
    )
    AND (p_industries IS NULL OR r.industries && p_industries)
  ORDER BY r.created_at DESC;
$$;
