-- Add archived_at column to programs table
ALTER TABLE public.programs 
ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP WITH TIME ZONE NULL;

-- Add archived_at column to resources table
ALTER TABLE public.resources 
ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP WITH TIME ZONE NULL;

-- Add index for efficient querying of non-archived items
CREATE INDEX IF NOT EXISTS idx_programs_archived_at ON public.programs(archived_at);
CREATE INDEX IF NOT EXISTS idx_resources_archived_at ON public.resources(archived_at);

-- Update get_programs_for_current_user to exclude archived programs
CREATE OR REPLACE FUNCTION public.get_programs_for_current_user()
 RETURNS SETOF programs
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH me AS (
    SELECT (
      -- Check for active subscription
      EXISTS (
        SELECT 1 FROM public.subscriptions s
        WHERE s.user_id = auth.uid()
          AND s.status IN ('active', 'trialing')
          AND (s.next_billing_at IS NULL OR s.next_billing_at > now())
      )
      OR
      -- Check for premium profile
      EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid()
          AND p.is_premium = true
          AND (p.premium_until IS NULL OR p.premium_until > now())
      )
    ) as is_paid
  )
  SELECT p.*
  FROM public.programs p
  LEFT JOIN public.program_visibility pv ON pv.program_id = p.id
  CROSS JOIN me
  WHERE
    p.archived_at IS NULL
    AND (
      (COALESCE(pv.tier, 'free_paid'::tier) = 'free_paid'::tier)
      OR (COALESCE(pv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true)
    )
  ORDER BY p.created_at DESC;
$function$;

-- Update get_resources_for_current_user (base version) to exclude archived resources
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user()
 RETURNS SETOF resources
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    r.archived_at IS NULL
    AND (
      COALESCE(rv.tier, 'free_paid') = 'free_paid'
      OR (rv.tier = 'paid' AND me.is_paid = true)
    )
  ORDER BY r.created_at DESC;
$function$;

-- Update get_resources_for_current_user with p_industries parameter
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(p_industries text[] DEFAULT NULL::text[])
 RETURNS SETOF resources
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH me AS (
    SELECT (
      EXISTS (
        SELECT 1 FROM public.subscriptions s
        WHERE s.user_id = auth.uid()
          AND s.status IN ('active', 'trialing')
          AND (s.next_billing_at IS NULL OR s.next_billing_at > now())
      )
      OR
      EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid()
          AND p.is_premium = true
          AND (p.premium_until IS NULL OR p.premium_until > now())
      )
    ) as is_paid
  )
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  CROSS JOIN me
  WHERE
    r.archived_at IS NULL
    AND (COALESCE(rv.tier, 'free_paid'::tier) = 'free_paid'::tier
    OR (COALESCE(rv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true))
    AND (p_industries IS NULL OR r.industries && p_industries)
  ORDER BY r.created_at DESC;
$function$;

-- Update get_resources_for_current_user with p_industry parameter
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(p_industry text DEFAULT NULL::text)
 RETURNS SETOF resources
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    r.archived_at IS NULL
    AND (COALESCE(rv.tier, 'free_paid'::tier) = 'free_paid'::tier
    OR (COALESCE(rv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true))
    AND (p_industry IS NULL OR r.industry = p_industry)
  ORDER BY r.created_at DESC;
$function$;