-- Create tier enum
CREATE TYPE public.tier AS ENUM ('free', 'paid', 'both');

-- Visibility tables for programs and resources
CREATE TABLE public.program_visibility (
  program_id uuid NOT NULL REFERENCES public.programs(id) ON DELETE CASCADE,
  tier public.tier NOT NULL DEFAULT 'free',
  updated_by uuid REFERENCES auth.users(id),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (program_id)
);

CREATE TABLE public.resource_visibility (
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  tier public.tier NOT NULL DEFAULT 'free',
  updated_by uuid REFERENCES auth.users(id),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (resource_id)
);

-- View to check if user has active paid subscription
CREATE OR REPLACE VIEW public.user_paid_status AS
SELECT
  u.id as user_id,
  EXISTS (
    SELECT 1 FROM public.subscriptions s
    WHERE s.user_id = u.id
      AND s.status = 'active'
  ) as is_paid
FROM auth.users u;

-- Enable RLS
ALTER TABLE public.program_visibility ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_visibility ENABLE ROW LEVEL SECURITY;

-- RLS policies: only admins can read/write visibility tables
CREATE POLICY "program_visibility_admin_rw" ON public.program_visibility
FOR ALL USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "resource_visibility_admin_rw" ON public.resource_visibility
FOR ALL USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- RPC to fetch programs for current user based on their subscription tier
CREATE OR REPLACE FUNCTION public.get_programs_for_current_user()
RETURNS SETOF public.programs
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  WITH me AS (
    SELECT COALESCE(
      (SELECT is_paid FROM public.user_paid_status ups WHERE ups.user_id = auth.uid()),
      false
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

-- RPC to fetch resources for current user based on their subscription tier
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user()
RETURNS SETOF public.resources
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  WITH me AS (
    SELECT COALESCE(
      (SELECT is_paid FROM public.user_paid_status ups WHERE ups.user_id = auth.uid()),
      false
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

-- Admin helper functions to set tiers
CREATE OR REPLACE FUNCTION public.set_program_tier(p_program_id uuid, p_tier public.tier)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  
  INSERT INTO public.program_visibility (program_id, tier, updated_by)
  VALUES (p_program_id, p_tier, auth.uid())
  ON CONFLICT (program_id) DO UPDATE 
  SET tier = EXCLUDED.tier, updated_by = auth.uid(), updated_at = now();
END;
$$;

CREATE OR REPLACE FUNCTION public.set_resource_tier(p_resource_id uuid, p_tier public.tier)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  
  INSERT INTO public.resource_visibility (resource_id, tier, updated_by)
  VALUES (p_resource_id, p_tier, auth.uid())
  ON CONFLICT (resource_id) DO UPDATE 
  SET tier = EXCLUDED.tier, updated_by = auth.uid(), updated_at = now();
END;
$$;