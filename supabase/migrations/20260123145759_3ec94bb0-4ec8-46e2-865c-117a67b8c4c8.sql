-- Fix 1: Restore authorization check to set_program_tier function
CREATE OR REPLACE FUNCTION public.set_program_tier(p_program_id uuid, p_tier tier)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Restore authorization check that was removed in migration 20260117161306
  IF NOT is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  
  INSERT INTO public.program_visibility (program_id, tier, updated_by)
  VALUES (p_program_id, p_tier, auth.uid())
  ON CONFLICT (program_id) DO UPDATE 
  SET tier = EXCLUDED.tier, updated_by = auth.uid(), updated_at = now();
END;
$function$;

-- Fix 2: Restore authorization check to set_resource_tier function
CREATE OR REPLACE FUNCTION public.set_resource_tier(p_resource_id uuid, p_tier tier)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Restore authorization check that was removed in migration 20260117161306
  IF NOT is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  
  INSERT INTO public.resource_visibility (resource_id, tier, updated_by)
  VALUES (p_resource_id, p_tier, auth.uid())
  ON CONFLICT (resource_id) DO UPDATE 
  SET tier = EXCLUDED.tier, updated_by = auth.uid(), updated_at = now();
END;
$function$;

-- Fix 3: Restore authorization check to get_all_resources_admin function
CREATE OR REPLACE FUNCTION public.get_all_resources_admin(p_industries text[] DEFAULT NULL::text[])
 RETURNS TABLE(id uuid, slug text, title text, short_desc text, logo_url text, kind text, external_url text, created_at timestamp with time zone, updated_at timestamp with time zone, is_public boolean, tags text[], description text, industry text, industries text[], tier tier)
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
    COALESCE(rv.tier, 'free_paid'::tier) as tier
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  WHERE is_admin(auth.uid())  -- Restore authorization check
    AND (p_industries IS NULL OR r.industries && p_industries)
  ORDER BY r.created_at DESC;
$function$;

-- Fix 4: Ensure signup_info has proper SELECT policy (drop and recreate to be explicit)
DROP POLICY IF EXISTS "Users can view their own signup info" ON public.signup_info;
CREATE POLICY "Users can view own signup info only"
  ON public.signup_info FOR SELECT
  USING (auth.uid() = user_id);

-- Ensure admins policy exists for signup_info
DROP POLICY IF EXISTS "Admins can view all signup info" ON public.signup_info;
CREATE POLICY "Admins can view all signup info"
  ON public.signup_info FOR SELECT
  USING (is_admin(auth.uid()));