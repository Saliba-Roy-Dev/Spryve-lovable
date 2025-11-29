-- Create newsletter issues table
CREATE TABLE public.newsletter_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  header_image_url TEXT,
  content TEXT NOT NULL,
  external_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.newsletter_issues ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view published issues
CREATE POLICY "Anyone can view published newsletter issues"
ON public.newsletter_issues
FOR SELECT
USING (is_published = true);

-- Policy: Admins can view all issues
CREATE POLICY "Admins can view all newsletter issues"
ON public.newsletter_issues
FOR SELECT
USING (is_admin(auth.uid()));

-- Policy: Admins can manage all issues
CREATE POLICY "Admins can manage newsletter issues"
ON public.newsletter_issues
FOR ALL
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- Create indexes
CREATE INDEX idx_newsletter_issues_published ON public.newsletter_issues(is_published, published_at DESC);
CREATE INDEX idx_newsletter_issues_slug ON public.newsletter_issues(slug);

-- Create storage bucket for newsletter headers
INSERT INTO storage.buckets (id, name, public)
VALUES ('newsletter-headers', 'newsletter-headers', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for newsletter headers
CREATE POLICY "Anyone can view newsletter headers"
ON storage.objects
FOR SELECT
USING (bucket_id = 'newsletter-headers');

CREATE POLICY "Admins can upload newsletter headers"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'newsletter-headers' 
  AND is_admin(auth.uid())
);

CREATE POLICY "Admins can update newsletter headers"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'newsletter-headers' 
  AND is_admin(auth.uid())
);

CREATE POLICY "Admins can delete newsletter headers"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'newsletter-headers' 
  AND is_admin(auth.uid())
);