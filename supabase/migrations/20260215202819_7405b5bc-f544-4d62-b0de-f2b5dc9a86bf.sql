
-- Add proper typed columns
ALTER TABLE public.programs 
  ADD COLUMN IF NOT EXISTS application_deadline timestamptz NULL,
  ADD COLUMN IF NOT EXISTS deadline_status text NULL;

-- Migrate data from the old text "deadline" column:

-- 1) Convert valid US-format date strings (M/D/YYYY) to timestamptz
UPDATE public.programs
SET application_deadline = TO_TIMESTAMP(deadline, 'MM/DD/YYYY')
WHERE deadline IS NOT NULL 
  AND deadline ~ '^\d{1,2}/\d{1,2}/\d{4}$'
  AND application_deadline IS NULL;

-- 2) Mark "Closed"/"closed" as deadline_status = 'closed'
UPDATE public.programs
SET deadline_status = 'closed'
WHERE LOWER(deadline) = 'closed'
  AND deadline_status IS NULL;

-- 3) Mark "Open"/"open" as deadline_status = 'open'
UPDATE public.programs
SET deadline_status = 'open'
WHERE LOWER(deadline) = 'open'
  AND deadline_status IS NULL;

-- 4) Mark TBA-like entries
UPDATE public.programs
SET deadline_tba = true
WHERE LOWER(deadline) IN ('tba', 'to be announced')
  AND deadline_tba = false;

-- 5) Freeform text entries (e.g. "Opens in Oct 2025", "Join the Waitlist") → store as deadline_status
UPDATE public.programs
SET deadline_status = deadline
WHERE deadline IS NOT NULL
  AND application_deadline IS NULL
  AND deadline_status IS NULL
  AND deadline_tba = false
  AND deadline !~ '^\d{1,2}/\d{1,2}/\d{4}$';

-- Now recreate RPCs to include new columns

DROP FUNCTION IF EXISTS public.get_programs_for_current_user();

CREATE OR REPLACE FUNCTION public.get_programs_for_current_user()
 RETURNS TABLE(
   archived_at timestamptz, category text, cover_url text, created_at timestamptz,
   deadline text, deadline_tba boolean, application_deadline timestamptz, deadline_status text,
   description text, id uuid, industry text, is_public boolean, "Link to apply" text,
   location text, logo_url text, name text, short_desc text, slug text,
   start_date text, sub_industry text, tags text[], tier tier, title text, updated_at timestamptz
 )
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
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
    p.deadline_tba, p.application_deadline, p.deadline_status,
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
$$;

DROP FUNCTION IF EXISTS public.get_all_programs_admin();

CREATE OR REPLACE FUNCTION public.get_all_programs_admin()
 RETURNS TABLE(
   id uuid, slug text, name text, title text, description text, short_desc text,
   category text, location text, industry text, sub_industry text,
   logo_url text, cover_url text, deadline text, deadline_tba boolean,
   application_deadline timestamptz, deadline_status text,
   start_date text, is_public boolean, created_at timestamptz, updated_at timestamptz,
   tags text[], "Link to apply" text, archived_at timestamptz, tier tier
 )
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT 
    p.id, p.slug, p.name, p.title, p.description, p.short_desc,
    p.category, p.location, p.industry, p.sub_industry,
    p.logo_url, p.cover_url, p.deadline, p.deadline_tba,
    p.application_deadline, p.deadline_status,
    p.start_date, p.is_public, p.created_at, p.updated_at, p.tags,
    p."Link to apply", p.archived_at,
    COALESCE(pv.tier, 'free_paid'::tier) as tier
  FROM public.programs p
  LEFT JOIN public.program_visibility pv ON pv.program_id = p.id
  WHERE is_admin(auth.uid())
  ORDER BY p.created_at DESC;
$$;
