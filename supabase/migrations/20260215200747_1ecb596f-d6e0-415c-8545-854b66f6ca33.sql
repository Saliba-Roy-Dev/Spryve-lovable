
DROP FUNCTION IF EXISTS public.get_programs_for_current_user();
DROP FUNCTION IF EXISTS public.get_all_programs_admin();

-- Recreate get_programs_for_current_user with deadline_tba
CREATE OR REPLACE FUNCTION public.get_programs_for_current_user()
 RETURNS TABLE(archived_at timestamp with time zone, category text, cover_url text, created_at timestamp with time zone, deadline text, deadline_tba boolean, description text, id uuid, industry text, is_public boolean, "Link to apply" text, location text, logo_url text, name text, short_desc text, slug text, start_date text, sub_industry text, tags text[], tier tier, title text, updated_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    p.deadline_tba,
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
      (p.is_public = true AND COALESCE(pv.tier, 'free_paid'::public.tier) IN ('free_paid','both','free'))
      OR (COALESCE(pv.tier, 'free_paid'::public.tier) IN ('paid','both') AND me.is_paid = true)
    )
  ORDER BY p.updated_at DESC;
$function$;

-- Recreate get_all_programs_admin with deadline_tba
CREATE OR REPLACE FUNCTION public.get_all_programs_admin()
 RETURNS TABLE(id uuid, slug text, name text, title text, description text, short_desc text, category text, location text, industry text, sub_industry text, logo_url text, cover_url text, deadline text, deadline_tba boolean, start_date text, is_public boolean, created_at timestamp with time zone, updated_at timestamp with time zone, tags text[], "Link to apply" text, archived_at timestamp with time zone, tier tier)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT 
    p.id, p.slug, p.name, p.title, p.description, p.short_desc,
    p.category, p.location, p.industry, p.sub_industry,
    p.logo_url, p.cover_url, p.deadline, p.deadline_tba, p.start_date,
    p.is_public, p.created_at, p.updated_at, p.tags,
    p."Link to apply", p.archived_at,
    COALESCE(pv.tier, 'free_paid'::tier) as tier
  FROM public.programs p
  LEFT JOIN public.program_visibility pv ON pv.program_id = p.id
  WHERE is_admin(auth.uid())
  ORDER BY p.created_at DESC;
$function$;
