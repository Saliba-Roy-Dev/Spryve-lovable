-- Fix 1: Add UPDATE and DELETE policies to signup_info table
CREATE POLICY "Users can update their own signup info"
ON signup_info FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own signup info"
ON signup_info FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY "Admins can update signup info"
ON signup_info FOR UPDATE
USING (has_role(auth.uid(), 'admin'))
WITH CHECK (has_role(auth.uid(), 'admin'));

-- Fix 2: Completely fix org_members infinite recursion
-- Create helper function for checking org admin status
CREATE OR REPLACE FUNCTION public.is_org_admin(_user_id uuid, _org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.org_members
    WHERE user_id = _user_id 
    AND org_id = _org_id 
    AND role IN ('owner', 'admin')
  )
$$;

-- Drop and recreate the problematic policy
DROP POLICY IF EXISTS "Admins can manage org members" ON org_members;

CREATE POLICY "Admins can manage org members"
ON org_members FOR ALL
USING (
  is_org_admin(auth.uid(), org_id) OR is_admin(auth.uid())
);

-- Fix 3: Consolidate admin systems - migrate admin table to user_roles
INSERT INTO user_roles (user_id, role)
SELECT user_id, 'admin'::app_role
FROM admin
ON CONFLICT (user_id, role) DO NOTHING;

-- Drop the admin table to prevent dual admin systems
DROP TABLE IF EXISTS admin CASCADE;