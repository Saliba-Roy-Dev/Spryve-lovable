
-- 1. Create templates table
CREATE TABLE public.templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text,
  tags text[] DEFAULT '{}'::text[],
  is_paid boolean NOT NULL DEFAULT false,
  file_path text NOT NULL,
  file_name text,
  file_type text,
  thumbnail_path text,
  preview_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- 2. Indexes
CREATE INDEX idx_templates_created_at ON public.templates (created_at DESC);
CREATE INDEX idx_templates_category ON public.templates (category);
CREATE INDEX idx_templates_tags ON public.templates USING gin (tags);

-- 3. Auto-update updated_at trigger
CREATE TRIGGER set_templates_updated_at
  BEFORE UPDATE ON public.templates
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. Enable RLS
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
-- All authenticated users can read template metadata
CREATE POLICY "Authenticated users can read templates"
ON public.templates FOR SELECT TO authenticated
USING (true);

-- Admins can insert
CREATE POLICY "Admins can insert templates"
ON public.templates FOR INSERT TO authenticated
WITH CHECK (is_admin(auth.uid()));

-- Admins can update
CREATE POLICY "Admins can update templates"
ON public.templates FOR UPDATE TO authenticated
USING (is_admin(auth.uid()));

-- Admins can delete
CREATE POLICY "Admins can delete templates"
ON public.templates FOR DELETE TO authenticated
USING (is_admin(auth.uid()));

-- 6. Storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('templates-files', 'templates-files', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('templates-thumbnails', 'templates-thumbnails', true);

-- 7. Storage policies for templates-thumbnails (public read)
CREATE POLICY "Anyone can read template thumbnails"
ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'templates-thumbnails');

CREATE POLICY "Admins can upload template thumbnails"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'templates-thumbnails' AND is_admin(auth.uid()));

CREATE POLICY "Admins can update template thumbnails"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'templates-thumbnails' AND is_admin(auth.uid()));

CREATE POLICY "Admins can delete template thumbnails"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'templates-thumbnails' AND is_admin(auth.uid()));

-- 8. Storage policies for templates-files (private, admin upload only)
CREATE POLICY "Admins can upload template files"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'templates-files' AND is_admin(auth.uid()));

CREATE POLICY "Admins can update template files"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'templates-files' AND is_admin(auth.uid()));

CREATE POLICY "Admins can delete template files"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'templates-files' AND is_admin(auth.uid()));

-- No public SELECT on templates-files; downloads happen via signed URLs from edge function
