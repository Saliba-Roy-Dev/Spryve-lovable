-- Create banners table for partner and category logos
CREATE TABLE public.banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('partner', 'category')),
  logo_url TEXT NOT NULL,
  link TEXT,
  name TEXT,
  priority INTEGER NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;

-- Public can view active banners
CREATE POLICY "Anyone can view active banners"
ON public.banners
FOR SELECT
USING (is_active = true);

-- Admins can manage banners
CREATE POLICY "Admins can manage banners"
ON public.banners
FOR ALL
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- Create index for better query performance
CREATE INDEX idx_banners_type ON public.banners(type, is_active);

-- Add some sample data
INSERT INTO public.banners (type, name, logo_url, priority) VALUES
  ('partner', 'Partner 1', 'https://placeholder.svg', 1),
  ('partner', 'Partner 2', 'https://placeholder.svg', 2),
  ('partner', 'Partner 3', 'https://placeholder.svg', 3),
  ('category', 'Programs', 'https://placeholder.svg', 1),
  ('category', 'Resources', 'https://placeholder.svg', 2),
  ('category', 'Subscription', 'https://placeholder.svg', 3);