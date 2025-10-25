-- Update admin functions to include tier information
DROP FUNCTION IF EXISTS public.get_all_programs_admin();
DROP FUNCTION IF EXISTS public.get_all_resources_admin();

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
  start_date timestamp with time zone,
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

CREATE OR REPLACE FUNCTION public.get_all_resources_admin()
RETURNS TABLE (
  id uuid,
  slug text,
  title text,
  short_desc text,
  logo_url text,
  kind text,
  external_url text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  is_public boolean,
  tags text[],
  description text,
  tier tier
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    r.*,
    COALESCE(rv.tier, 'free_paid'::tier) as tier
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  WHERE is_admin(auth.uid())
  ORDER BY r.created_at DESC;
$$;