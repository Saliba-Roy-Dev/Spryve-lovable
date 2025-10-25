-- Update all existing 'both' and 'free' records to 'free_paid'
UPDATE program_visibility SET tier = 'free_paid' WHERE tier IN ('both', 'free');
UPDATE resource_visibility SET tier = 'free_paid' WHERE tier IN ('both', 'free');

-- Update functions to use new tier values
CREATE OR REPLACE FUNCTION public.get_programs_for_current_user()
RETURNS SETOF programs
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
  SELECT p.*
  FROM public.programs p
  LEFT JOIN public.program_visibility pv ON pv.program_id = p.id
  CROSS JOIN me
  WHERE
    COALESCE(pv.tier, 'free_paid') = 'free_paid'
    OR (pv.tier = 'paid' AND me.is_paid = true)
  ORDER BY p.created_at DESC;
$function$;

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
    COALESCE(rv.tier, 'free_paid') = 'free_paid'
    OR (rv.tier = 'paid' AND me.is_paid = true)
  ORDER BY r.created_at DESC;
$function$;