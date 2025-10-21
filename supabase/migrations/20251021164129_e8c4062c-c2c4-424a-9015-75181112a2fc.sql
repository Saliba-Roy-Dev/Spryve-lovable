-- Drop the view that exposes auth.users (security linter issue)
DROP VIEW IF EXISTS public.user_paid_status;

-- Update RPC functions to check subscription status directly without the view
CREATE OR REPLACE FUNCTION public.get_programs_for_current_user()
RETURNS SETOF public.programs
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  WITH me AS (
    SELECT EXISTS (
      SELECT 1 FROM public.subscriptions s
      WHERE s.user_id = auth.uid()
        AND s.status = 'active'
    ) as is_paid
  )
  SELECT p.*
  FROM public.programs p
  LEFT JOIN public.program_visibility pv ON pv.program_id = p.id
  CROSS JOIN me
  WHERE
    COALESCE(pv.tier, 'free') IN ('free', 'both')
    OR (pv.tier = 'paid' AND me.is_paid = true)
  ORDER BY p.created_at DESC;
$$;

CREATE OR REPLACE FUNCTION public.get_resources_for_current_user()
RETURNS SETOF public.resources
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  WITH me AS (
    SELECT EXISTS (
      SELECT 1 FROM public.subscriptions s
      WHERE s.user_id = auth.uid()
        AND s.status = 'active'
    ) as is_paid
  )
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  CROSS JOIN me
  WHERE
    COALESCE(rv.tier, 'free') IN ('free', 'both')
    OR (rv.tier = 'paid' AND me.is_paid = true)
  ORDER BY r.created_at DESC;
$$;

-- Add helper function to check if current user is paid (without view)
CREATE OR REPLACE FUNCTION public.is_user_paid()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.subscriptions s
    WHERE s.user_id = auth.uid()
      AND s.status = 'active'
  );
$$;