-- Ensure templates table RLS + canonical CRUD policies
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

-- Drop old/non-canonical table policies (if they exist)
DROP POLICY IF EXISTS "Authenticated users can read templates" ON public.templates;
DROP POLICY IF EXISTS "Admins can insert templates" ON public.templates;
DROP POLICY IF EXISTS "Admins can update templates" ON public.templates;
DROP POLICY IF EXISTS "Admins can delete templates" ON public.templates;
DROP POLICY IF EXISTS "templates_select_authenticated" ON public.templates;
DROP POLICY IF EXISTS "templates_insert_admin" ON public.templates;
DROP POLICY IF EXISTS "templates_update_admin" ON public.templates;
DROP POLICY IF EXISTS "templates_delete_admin" ON public.templates;

CREATE POLICY "templates_select_authenticated"
ON public.templates
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "templates_insert_admin"
ON public.templates
FOR INSERT
TO authenticated
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "templates_update_admin"
ON public.templates
FOR UPDATE
TO authenticated
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "templates_delete_admin"
ON public.templates
FOR DELETE
TO authenticated
USING (is_admin(auth.uid()));

-- Keep grants explicit so RLS can be evaluated
GRANT SELECT, INSERT, UPDATE, DELETE ON public.templates TO authenticated;
GRANT SELECT ON public.templates TO anon;

-- Auto-fill creator when omitted
ALTER TABLE public.templates
  ALTER COLUMN created_by SET DEFAULT auth.uid();

-- Storage RLS fix (actual failing path was templates-files upload)
-- Drop existing template-related storage policies
DROP POLICY IF EXISTS "Admins can upload template files" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update template files" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete template files" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can read template thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload template thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update template thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete template thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "templates_files_admin_select" ON storage.objects;
DROP POLICY IF EXISTS "templates_files_admin_insert" ON storage.objects;
DROP POLICY IF EXISTS "templates_files_admin_update" ON storage.objects;
DROP POLICY IF EXISTS "templates_files_admin_delete" ON storage.objects;
DROP POLICY IF EXISTS "templates_thumbnails_public_select" ON storage.objects;
DROP POLICY IF EXISTS "templates_thumbnails_admin_insert" ON storage.objects;
DROP POLICY IF EXISTS "templates_thumbnails_admin_update" ON storage.objects;
DROP POLICY IF EXISTS "templates_thumbnails_admin_delete" ON storage.objects;

-- templates-files: private, admin CRUD only
CREATE POLICY "templates_files_admin_select"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'templates-files' AND is_admin(auth.uid()));

CREATE POLICY "templates_files_admin_insert"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'templates-files' AND is_admin(auth.uid()));

CREATE POLICY "templates_files_admin_update"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'templates-files' AND is_admin(auth.uid()))
WITH CHECK (bucket_id = 'templates-files' AND is_admin(auth.uid()));

CREATE POLICY "templates_files_admin_delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'templates-files' AND is_admin(auth.uid()));

-- templates-thumbnails: public read, admin write
CREATE POLICY "templates_thumbnails_public_select"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'templates-thumbnails');

CREATE POLICY "templates_thumbnails_admin_insert"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'templates-thumbnails' AND is_admin(auth.uid()));

CREATE POLICY "templates_thumbnails_admin_update"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'templates-thumbnails' AND is_admin(auth.uid()))
WITH CHECK (bucket_id = 'templates-thumbnails' AND is_admin(auth.uid()));

CREATE POLICY "templates_thumbnails_admin_delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'templates-thumbnails' AND is_admin(auth.uid()));