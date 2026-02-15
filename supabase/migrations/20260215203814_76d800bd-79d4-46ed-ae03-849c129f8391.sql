-- Add UPDATE policy for admins on programs
CREATE POLICY "Admins can update programs"
ON public.programs FOR UPDATE
TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

-- Add INSERT policy for admins on programs
CREATE POLICY "Admins can insert programs"
ON public.programs FOR INSERT
TO authenticated
WITH CHECK (public.is_admin(auth.uid()));

-- Add DELETE policy for admins on programs
CREATE POLICY "Admins can delete programs"
ON public.programs FOR DELETE
TO authenticated
USING (public.is_admin(auth.uid()));