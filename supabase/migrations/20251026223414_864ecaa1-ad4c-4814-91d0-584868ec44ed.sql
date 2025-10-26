-- Add industry column to resources table
ALTER TABLE public.resources 
ADD COLUMN IF NOT EXISTS industry text;

-- Create index for better filtering performance
CREATE INDEX IF NOT EXISTS idx_resources_industry ON public.resources(industry);

-- Update the get_resources_for_current_user function to support industry filtering
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(p_industry text DEFAULT NULL)
RETURNS SETOF resources
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
    (COALESCE(rv.tier, 'free_paid') = 'free_paid'
    OR (rv.tier = 'paid' AND me.is_paid = true))
    AND (p_industry IS NULL OR r.industry = p_industry)
  ORDER BY r.created_at DESC;
$function$;

-- Update the get_all_resources_admin function to support industry filtering
CREATE OR REPLACE FUNCTION public.get_all_resources_admin(p_industry text DEFAULT NULL)
RETURNS TABLE(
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
  industry text,
  tier tier
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT 
    r.id,
    r.slug,
    r.title,
    r.short_desc,
    r.logo_url,
    r.kind,
    r.external_url,
    r.created_at,
    r.updated_at,
    r.is_public,
    r.tags,
    r.description,
    r.industry,
    COALESCE(rv.tier, 'free_paid'::tier) as tier
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  WHERE is_admin(auth.uid())
    AND (p_industry IS NULL OR r.industry = p_industry)
  ORDER BY r.created_at DESC;
$function$;