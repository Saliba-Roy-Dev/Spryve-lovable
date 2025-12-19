-- Fix 1: payment_links_view - Add security barrier to prevent RLS bypass
-- Drop and recreate the view with security_barrier
DROP VIEW IF EXISTS public.payment_links_view;
CREATE VIEW public.payment_links_view WITH (security_barrier = true) AS
SELECT 
  created_at,
  user_id,
  order_id,
  plan_key
FROM public.payment_links
WHERE user_id = auth.uid() OR is_admin(auth.uid());

-- Fix 2: activity_log - Ensure INSERT validates actor matches the authenticated user
DROP POLICY IF EXISTS "Users can insert activity log" ON public.activity_log;
CREATE POLICY "Users can insert their own activity log" 
ON public.activity_log 
FOR INSERT 
WITH CHECK (auth.uid() = actor);

-- Fix 3: analytics_events - Validate user_id matches auth.uid() when provided
DROP POLICY IF EXISTS "Anyone can insert analytics events" ON public.analytics_events;
CREATE POLICY "Users can insert own analytics events"
ON public.analytics_events
FOR INSERT
WITH CHECK (
  user_id IS NULL OR user_id = auth.uid()
);