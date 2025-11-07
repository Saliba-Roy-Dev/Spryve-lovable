-- Fix search_path for validate_banner_logo function
CREATE OR REPLACE FUNCTION public.validate_banner_logo()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_active = true AND (NEW.logo_url IS NULL OR NEW.logo_url = '') THEN
    RAISE EXCEPTION 'Cannot activate banner without a logo_url';
  END IF;
  RETURN NEW;
END;
$$;