-- Update get_programs_for_current_user to check both subscriptions AND profile premium status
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
    (COALESCE(pv.tier, 'free_paid'::tier) = 'free_paid'::tier)
    OR (COALESCE(pv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true)
  ORDER BY p.created_at DESC;
$function$;

-- Update get_resources_for_current_user to check both subscriptions AND profile premium status
CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(p_industries text[] DEFAULT NULL)
RETURNS SETOF resources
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
  SELECT r.*
  FROM public.resources r
  LEFT JOIN public.resource_visibility rv ON rv.resource_id = r.id
  CROSS JOIN me
  WHERE
    (COALESCE(rv.tier, 'free_paid'::tier) = 'free_paid'::tier
    OR (COALESCE(rv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true))
    AND (p_industries IS NULL OR r.industries && p_industries)
  ORDER BY r.created_at DESC;
$function$;