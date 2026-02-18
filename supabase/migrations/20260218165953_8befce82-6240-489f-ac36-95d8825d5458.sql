
-- Add UPDATE policy for admins on contact_settings
CREATE POLICY "admins_update_contact_settings"
ON public.contact_settings
FOR UPDATE
TO authenticated
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- Add INSERT policy for admins on contact_settings (needed if upsert is used)
CREATE POLICY "admins_insert_contact_settings"
ON public.contact_settings
FOR INSERT
TO authenticated
WITH CHECK (is_admin(auth.uid()));
