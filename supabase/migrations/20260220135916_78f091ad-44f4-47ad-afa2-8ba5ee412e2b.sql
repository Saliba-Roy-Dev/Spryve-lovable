
-- Fix 1: Drop the broken admin SELECT policy (uses wrong JWT claim check)
DROP POLICY IF EXISTS "Admins can read all banners" ON public.banners;

-- Fix 2: Drop the anon-only active banners policy 
-- (authenticated users were losing access on sign-in)
DROP POLICY IF EXISTS "Anon can read active banners" ON public.banners;

-- Fix 3: Correct admin SELECT — uses is_admin() which checks admin_users table
CREATE POLICY "Admins can read all banners"
ON public.banners
FOR SELECT
TO authenticated
USING (is_admin(auth.uid()));

-- Fix 4: Public active banners — cover BOTH anon and authenticated non-admins
CREATE POLICY "Public can read active banners"
ON public.banners
FOR SELECT
TO anon, authenticated
USING (COALESCE(is_active, false) = true);
