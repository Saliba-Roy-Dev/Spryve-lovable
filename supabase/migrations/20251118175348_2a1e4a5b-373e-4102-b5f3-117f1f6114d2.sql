-- Fix security definer view warning by recreating as regular view
DROP VIEW IF EXISTS public.payment_links_view CASCADE;

CREATE VIEW public.payment_links_view 
WITH (security_invoker = true) AS
SELECT 
  provider_payment_id as order_id,
  user_id,
  metadata->>'plan_key' as plan_key,
  created_at
FROM public.payments
WHERE provider = 'purpl';

COMMENT ON VIEW public.payment_links_view IS 'Temporary compatibility view for payment_links. Use payments table directly.';