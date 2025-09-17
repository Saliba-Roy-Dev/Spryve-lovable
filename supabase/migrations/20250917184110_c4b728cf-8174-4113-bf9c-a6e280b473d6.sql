-- Fix the security issue with the function by setting search_path
CREATE OR REPLACE FUNCTION public.get_favorite_type(fav public.favorites)
RETURNS text 
LANGUAGE plpgsql 
IMMUTABLE 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF fav.resource_id IS NOT NULL THEN
    RETURN 'resource';
  ELSIF fav.program_id IS NOT NULL THEN
    RETURN 'program';
  ELSE
    RETURN 'unknown';
  END IF;
END;
$$;