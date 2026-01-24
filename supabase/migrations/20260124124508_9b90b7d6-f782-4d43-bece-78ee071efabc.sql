-- Add RLS policies for banners table to allow admin access

-- Allow admins to read all banners
CREATE POLICY "Admins can read all banners"
ON public.banners
FOR SELECT
USING (is_admin(auth.uid()));

-- Allow admins to insert banners
CREATE POLICY "Admins can insert banners"
ON public.banners
FOR INSERT
WITH CHECK (is_admin(auth.uid()));

-- Allow admins to update banners
CREATE POLICY "Admins can update banners"
ON public.banners
FOR UPDATE
USING (is_admin(auth.uid()));

-- Allow admins to delete banners
CREATE POLICY "Admins can delete banners"
ON public.banners
FOR DELETE
USING (is_admin(auth.uid()));

-- Allow public read for active banners (for the marquee on public pages)
CREATE POLICY "Anyone can read active banners"
ON public.banners
FOR SELECT
USING (is_active = true);