-- Add explicit tier validation to visibility functions and add webhook nonce tracking

-- Create table for webhook replay protection
CREATE TABLE IF NOT EXISTS public.webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  event_id text NOT NULL,
  order_id text,
  processed_at timestamp with time zone NOT NULL DEFAULT now(),
  payload jsonb,
  UNIQUE(provider, event_id)
);

-- Enable RLS on webhook_events
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Service role can manage webhook events" ON public.webhook_events;

-- Only service role can access webhook events
CREATE POLICY "Service role can manage webhook events"
ON public.webhook_events
FOR ALL
USING (auth.role() = 'service_role'::text)
WITH CHECK (auth.role() = 'service_role'::text);

-- Update tier visibility functions with explicit validation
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
    -- Explicit tier validation with enum casting
    (COALESCE(pv.tier, 'free_paid'::tier) = 'free_paid'::tier)
    OR (COALESCE(pv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true)
  ORDER BY p.created_at DESC;
$function$;

CREATE OR REPLACE FUNCTION public.get_resources_for_current_user(p_industry text DEFAULT NULL)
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
    -- Explicit tier validation with enum casting
    (COALESCE(rv.tier, 'free_paid'::tier) = 'free_paid'::tier
    OR (COALESCE(rv.tier, 'free_paid'::tier) = 'paid'::tier AND me.is_paid = true))
    AND (p_industry IS NULL OR r.industry = p_industry)
  ORDER BY r.created_at DESC;
$function$;