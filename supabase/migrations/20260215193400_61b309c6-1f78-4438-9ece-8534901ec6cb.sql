
-- Drop existing restrictive SELECT policy that uses JWT role check (unreliable)
DROP POLICY IF EXISTS "Authenticated can select coming soon features" ON public.coming_soon_features;

-- SELECT: anon can read active features
CREATE POLICY "Anon can read active coming soon features"
ON public.coming_soon_features FOR SELECT
TO anon
USING (is_active = true);

-- SELECT: authenticated can read active features OR admins can read all
CREATE POLICY "Auth can read active or admin reads all coming soon"
ON public.coming_soon_features FOR SELECT
TO authenticated
USING (is_active = true OR is_admin(auth.uid()));

-- INSERT: only admins/editors
CREATE POLICY "Admins can insert coming soon features"
ON public.coming_soon_features FOR INSERT
TO authenticated
WITH CHECK (can_edit_content(auth.uid()));

-- UPDATE: only admins/editors
CREATE POLICY "Admins can update coming soon features"
ON public.coming_soon_features FOR UPDATE
TO authenticated
USING (can_edit_content(auth.uid()))
WITH CHECK (can_edit_content(auth.uid()));

-- DELETE: only admins/editors
CREATE POLICY "Admins can delete coming soon features"
ON public.coming_soon_features FOR DELETE
TO authenticated
USING (can_edit_content(auth.uid()));
