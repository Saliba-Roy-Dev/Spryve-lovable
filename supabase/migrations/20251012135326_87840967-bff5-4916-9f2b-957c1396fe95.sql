-- Fix 1: Create SECURITY DEFINER function to prevent infinite recursion in org_members
CREATE OR REPLACE FUNCTION public.is_org_member(_user_id uuid, _org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.org_members
    WHERE user_id = _user_id AND org_id = _org_id
  )
$$;

-- Fix 2: Drop and recreate org_members policies to use the new function
DROP POLICY IF EXISTS "Org members are viewable by org members" ON public.org_members;
DROP POLICY IF EXISTS "Admins can manage org members" ON public.org_members;

CREATE POLICY "Org members are viewable by org members"
ON public.org_members
FOR SELECT
USING (is_org_member(auth.uid(), org_id));

CREATE POLICY "Admins can manage org members"
ON public.org_members
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.org_members om
    WHERE om.org_id = org_members.org_id 
    AND om.user_id = auth.uid() 
    AND om.role IN ('owner', 'admin')
  ) OR is_admin(auth.uid())
);

-- Fix 3: Restrict activity_log to user's own activities only
DROP POLICY IF EXISTS "Activity log viewable by authenticated users" ON public.activity_log;

CREATE POLICY "Users can view their own activity"
ON public.activity_log
FOR SELECT
USING (auth.uid() = actor);

CREATE POLICY "Admins can view all activity"
ON public.activity_log
FOR SELECT
USING (is_admin(auth.uid()));