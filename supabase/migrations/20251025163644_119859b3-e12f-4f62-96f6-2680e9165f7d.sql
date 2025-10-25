-- Admin functions to fetch ALL content (bypassing tier filtering)
CREATE OR REPLACE FUNCTION public.get_all_programs_admin()
RETURNS SETOF programs
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT p.*
  FROM public.programs p
  WHERE is_admin(auth.uid())
  ORDER BY p.created_at DESC;
$$;

CREATE OR REPLACE FUNCTION public.get_all_resources_admin()
RETURNS SETOF resources
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT r.*
  FROM public.resources r
  WHERE is_admin(auth.uid())
  ORDER BY r.created_at DESC;
$$;