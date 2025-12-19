-- Fix the SECURITY DEFINER view issue by using SECURITY INVOKER
-- This ensures the view uses the querying user's permissions, not the view creator's
DROP VIEW IF EXISTS public.payment_links_view;
CREATE VIEW public.payment_links_view 
WITH (security_invoker = true, security_barrier = true) AS
SELECT 
  created_at,
  user_id,
  order_id,
  plan_key
FROM public.payment_links;