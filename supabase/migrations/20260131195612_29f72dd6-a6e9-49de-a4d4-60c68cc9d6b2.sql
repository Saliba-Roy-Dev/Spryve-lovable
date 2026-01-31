-- Drop all overloaded versions of get_all_resources_admin first
DROP FUNCTION IF EXISTS public.get_all_resources_admin();
DROP FUNCTION IF EXISTS public.get_all_resources_admin(text);
DROP FUNCTION IF EXISTS public.get_all_resources_admin(text[]);

-- Recreate the function with archived_at included
CREATE FUNCTION public.get_all_resources_admin(p_industries text[] DEFAULT NULL::text[])
 RETURNS TABLE(id uuid, slug text, title text, short_desc text, logo_url text, kind text, external_url text, created_at timestamp with time zone, updated_at timestamp with time zone, is_public boolean, tags text[], description text, industry text, industries text[], archived_at timestamp with time zone, tier tier)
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
    r.industries,
    r.archived_at,
    COALESCE(rv.tier, 'free_paid'::tier) as tier
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  WHERE is_admin(auth.uid())
    AND (p_industries IS NULL OR r.industries && p_industries)
  ORDER BY r.created_at DESC;
$function$;