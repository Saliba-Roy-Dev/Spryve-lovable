-- Add array columns for multi-select filtering on resources
-- Add industries array column (converting from single industry text)
ALTER TABLE public.resources ADD COLUMN IF NOT EXISTS industries text[];

-- Migrate existing industry data to industries array
UPDATE public.resources 
SET industries = ARRAY[industry]::text[]
WHERE industry IS NOT NULL AND industry != '';

-- Add countries array column for location filtering
ALTER TABLE public.resources ADD COLUMN IF NOT EXISTS countries text[];

-- Create GIN indexes for fast array filtering
CREATE INDEX IF NOT EXISTS idx_resources_industries_gin ON public.resources USING gin (industries);
CREATE INDEX IF NOT EXISTS idx_resources_countries_gin ON public.resources USING gin (countries);

-- Update the get_resources_for_current_user function to support multi-select filtering
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(
  p_industries text[] DEFAULT NULL,
  p_countries text[] DEFAULT NULL
)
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
    (COALESCE(rv.tier, 'free_paid'::tier) = 'free_paid'::tier
    OR (COALESCE(rv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true))
    AND (p_industries IS NULL OR r.industries && p_industries)
    AND (p_countries IS NULL OR r.countries && p_countries)
  ORDER BY r.created_at DESC;
$$;

-- Update the admin function to support multi-select filtering
CREATE OR REPLACE FUNCTION public.get_all_resources_admin(
  p_industries text[] DEFAULT NULL,
  p_countries text[] DEFAULT NULL
)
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
  industries text[],
  countries text[],
  tier tier
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
    r.industries,
    r.countries,
    COALESCE(rv.tier, 'free_paid'::tier) as tier
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  WHERE is_admin(auth.uid())
    AND (p_industries IS NULL OR r.industries && p_industries)
    AND (p_countries IS NULL OR r.countries && p_countries)
  ORDER BY r.created_at DESC;
$$;