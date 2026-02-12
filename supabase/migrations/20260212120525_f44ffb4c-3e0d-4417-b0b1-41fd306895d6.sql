
-- Update get_programs_for_current_user to filter by is_public
DROP FUNCTION IF EXISTS public.get_programs_for_current_user();

CREATE FUNCTION public.get_programs_for_current_user()
 RETURNS TABLE(archived_at timestamp with time zone, category text, cover_url text, created_at timestamp with time zone, deadline text, description text, id uuid, industry text, is_public boolean, "Link to apply" text, location text, logo_url text, name text, short_desc text, slug text, start_date text, sub_industry text, tags text[], tier tier, title text, updated_at timestamp with time zone)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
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
    p.archived_at, p.category, p.cover_url, p.created_at, p.deadline, p.description, p.id,
    p.industry, p.is_public, p."Link to apply", p.location, p.logo_url, p.name, p.short_desc,
    p.slug, p.start_date, p.sub_industry, p.tags,
    COALESCE(pv.tier, 'free_paid'::public.tier) AS tier,
    p.title, p.updated_at
  FROM public.programs p
  LEFT JOIN public.program_visibility pv ON pv.program_id = p.id
  CROSS JOIN me
  WHERE p.archived_at IS NULL
    AND p.deleted_at IS NULL
    AND p.is_public = true
    AND (
      (COALESCE(pv.tier, 'free_paid'::public.tier) IN ('free_paid'::public.tier, 'both'::public.tier, 'free'::public.tier))
      OR (COALESCE(pv.tier, 'free_paid'::public.tier) = 'paid'::public.tier AND me.is_paid = true)
    )
  ORDER BY p.updated_at DESC;
$$;

-- Update get_resources_for_current_user (no-arg version) to filter by is_public
DROP FUNCTION IF EXISTS public.get_resources_for_current_user();

CREATE FUNCTION public.get_resources_for_current_user()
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
    AND r.is_public = true
    AND (COALESCE(rv.tier, 'free_paid') = 'free_paid'
    OR (rv.tier = 'paid' AND me.is_paid = true))
  ORDER BY r.created_at DESC;
$$;

-- Update get_resources_for_current_user(text) to filter by is_public
DROP FUNCTION IF EXISTS public.get_resources_for_current_user(text);

CREATE FUNCTION public.get_resources_for_current_user(p_industry text DEFAULT NULL::text)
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
    AND r.is_public = true
    AND (COALESCE(rv.tier, 'free_paid'::tier) = 'free_paid'::tier
    OR (COALESCE(rv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true))
    AND (p_industry IS NULL OR r.industry = p_industry)
  ORDER BY r.created_at DESC;
$$;

-- Update get_resources_for_current_user(text[]) to filter by is_public
DROP FUNCTION IF EXISTS public.get_resources_for_current_user(text[]);

CREATE FUNCTION public.get_resources_for_current_user(p_industries text[] DEFAULT NULL::text[])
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
    AND r.is_public = true
    AND (COALESCE(rv.tier, 'free_paid'::tier) = 'free_paid'::tier
    OR (COALESCE(rv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true))
    AND (p_industries IS NULL OR r.industries && p_industries)
  ORDER BY r.created_at DESC;
$$;
