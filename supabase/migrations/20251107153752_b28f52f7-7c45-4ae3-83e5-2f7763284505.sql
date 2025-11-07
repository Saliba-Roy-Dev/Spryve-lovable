-- Normalize banners table structure and data
-- Add missing indexes for performance
CREATE INDEX IF NOT EXISTS idx_banners_type ON public.banners(type);
CREATE INDEX IF NOT EXISTS idx_banners_active ON public.banners(is_active);
CREATE INDEX IF NOT EXISTS idx_banners_priority ON public.banners(priority);

-- Update existing data: deactivate EMPTY entries
UPDATE public.banners 
SET is_active = false 
WHERE name = 'EMPTY';

-- Infer missing types using heuristics
UPDATE public.banners 
SET type = CASE
  WHEN name ILIKE 'partner%' THEN 'partner'
  WHEN name IN ('Programs', 'Resources', 'Subscription') THEN 'category'
  ELSE 'program'
END
WHERE type IS NULL OR type = '';

-- Ensure type column has proper constraint
ALTER TABLE public.banners 
ALTER COLUMN type SET NOT NULL;

-- Create storage bucket for banners (if not exists)
INSERT INTO storage.buckets (id, name, public)
VALUES ('banners', 'banners', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for banners bucket
CREATE POLICY "Anyone can view banner images"
ON storage.objects FOR SELECT
USING (bucket_id = 'banners');

CREATE POLICY "Admins can upload banner images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'banners' AND is_admin(auth.uid()));

CREATE POLICY "Admins can update banner images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'banners' AND is_admin(auth.uid()));

CREATE POLICY "Admins can delete banner images"
ON storage.objects FOR DELETE
USING (bucket_id = 'banners' AND is_admin(auth.uid()));

-- Add validation trigger to prevent active banners without logos
CREATE OR REPLACE FUNCTION public.validate_banner_logo()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_active = true AND (NEW.logo_url IS NULL OR NEW.logo_url = '') THEN
    RAISE EXCEPTION 'Cannot activate banner without a logo_url';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validate_banner_logo_trigger
BEFORE INSERT OR UPDATE ON public.banners
FOR EACH ROW
EXECUTE FUNCTION public.validate_banner_logo();