-- FIX: signup_info_safe view exposure to public internet
-- Issue: The view could potentially be queried by anon users even though
-- the WHERE clause filters by auth.uid(). We need to ensure the base table
-- RLS policies definitively block anon access.

-- Step 1: Drop existing SELECT policies that use 'public' role
DROP POLICY IF EXISTS "Users can view own signup info only" ON public.signup_info;
DROP POLICY IF EXISTS "Admins can view all signup info" ON public.signup_info;

-- Step 2: Create new SELECT policies that explicitly require authentication
-- This ensures anon users cannot access any data from the base table

-- Policy for authenticated users to view their own data
CREATE POLICY "Authenticated users can view own signup info"
ON public.signup_info
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Policy for admins to view all signup info
CREATE POLICY "Authenticated admins can view all signup info"
ON public.signup_info
FOR SELECT
TO authenticated
USING (is_admin(auth.uid()));

-- Step 3: Recreate the view to ensure it has the latest security configuration
DROP VIEW IF EXISTS public.signup_info_safe;

CREATE VIEW public.signup_info_safe
WITH (security_invoker = on) AS
SELECT 
  id,
  user_id,
  full_name,
  CASE 
    WHEN auth.uid() = user_id OR is_admin(auth.uid()) THEN email
    ELSE regexp_replace(email, '^[^@]+', '***')
  END AS email,
  age,
  country,
  country_other,
  CASE 
    WHEN auth.uid() = user_id OR is_admin(auth.uid()) THEN phone
    ELSE NULL
  END AS phone,
  industry,
  industry_other,
  startup_name,
  brief,
  created_at
FROM public.signup_info
WHERE auth.uid() = user_id OR is_admin(auth.uid());

-- Add documentation comment
COMMENT ON VIEW public.signup_info_safe IS 'Secure view that masks sensitive PII. Only accessible to authenticated users viewing their own data or admins. Anon users have no access.';