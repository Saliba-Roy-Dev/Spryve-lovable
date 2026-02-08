
DROP FUNCTION IF EXISTS public.get_programs_for_current_user();

CREATE FUNCTION public.get_programs_for_current_user()
RETURNS TABLE(
  id uuid,
  slug text,
  name text,
  title text,
  description text,
  short_desc text,
  category text,
  location text,
  industry text,
  sub_industry text,
  logo_url text,
  cover_url text,
  deadline text,
  start_date text,
  is_public boolean,
  created_at timestamptz,
  updated_at timestamptz,
  tags text[],
  "Link to apply" text,
  archived_at timestamptz,
  tier public.tier
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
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
  SELECT 
    p.id,
    p.slug,
    p.name,
    p.title,
    p.description,
    p.short_desc,
    p.category,
    p.location,
    p.industry,
    p.sub_industry,
    p.logo_url,
    p.cover_url,
    p.deadline,
    p.start_date,
    p.is_public,
    p.created_at,
    p.updated_at,
    p.tags,
    p."Link to apply",
    p.archived_at,
    COALESCE(pv.tier, 'free_paid'::tier) as tier
  FROM public.programs p
  LEFT JOIN public.program_visibility pv ON pv.program_id = p.id
  CROSS JOIN me
  WHERE
    p.archived_at IS NULL
    AND (
      (COALESCE(pv.tier, 'free_paid'::tier) = 'free_paid'::tier)
      OR (COALESCE(pv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true)
      OR (COALESCE(pv.tier, 'free_paid'::tier) = 'both'::tier)
      OR (COALESCE(pv.tier, 'free_paid'::tier) = 'free'::tier)
    )
  ORDER BY p.created_at DESC;
$$;
