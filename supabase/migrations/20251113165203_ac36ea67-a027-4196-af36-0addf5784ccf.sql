-- Add light and dark logo columns to banners table
ALTER TABLE public.banners
  ADD COLUMN IF NOT EXISTS logo_url_light TEXT,
  ADD COLUMN IF NOT EXISTS logo_url_dark TEXT;

-- Backfill with existing logo_url as fallback
UPDATE public.banners
  SET logo_url_light = COALESCE(logo_url_light, logo_url);

UPDATE public.banners
  SET logo_url_dark = COALESCE(logo_url_dark, logo_url);

-- Update the validation trigger to check for at least one logo
DROP TRIGGER IF EXISTS validate_banner_logo_trigger ON public.banners;

CREATE OR REPLACE FUNCTION public.validate_banner_logo()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF NEW.is_active = true AND 
     (NEW.logo_url IS NULL OR NEW.logo_url = '') AND
     (NEW.logo_url_light IS NULL OR NEW.logo_url_light = '') AND
     (NEW.logo_url_dark IS NULL OR NEW.logo_url_dark = '') 
  THEN
    RAISE EXCEPTION 'Cannot activate banner without at least one logo (logo_url, logo_url_light, or logo_url_dark)';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_banner_logo_trigger
  BEFORE INSERT OR UPDATE ON public.banners
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_banner_logo();