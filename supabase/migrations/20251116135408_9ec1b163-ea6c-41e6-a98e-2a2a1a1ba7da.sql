-- Fix type mismatch in get_all_programs_admin function
-- Both deadline and start_date should be text to match programs table schema
DROP FUNCTION IF EXISTS public.get_all_programs_admin();

CREATE OR REPLACE FUNCTION public.get_all_programs_admin()
RETURNS TABLE (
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
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  tags text[],
  "Link to apply" text,
  tier tier
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    p.*,
    COALESCE(pv.tier, 'free_paid'::tier) as tier
  FROM public.programs p
  LEFT JOIN public.program_visibility pv ON pv.program_id = p.id
  WHERE is_admin(auth.uid())
  ORDER BY p.created_at DESC;
$$;