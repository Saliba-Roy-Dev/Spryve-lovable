-- Fix 1: Create RPC function that returns only safe Purpl settings (no secrets)
CREATE OR REPLACE FUNCTION public.get_purpl_public_settings()
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'api_base_url', config->>'api_base_url',
    'create_order_endpoint', config->>'create_order_endpoint',
    'token_endpoint', config->>'token_endpoint',
    'client_id', config->>'client_id',
    'test_mode', (config->>'test_mode')::boolean
    -- Explicitly NOT returning: client_secret, webhook_secret
  ) 
  FROM public.payment_integration_settings
  WHERE provider = 'purpl' AND is_admin(auth.uid());
$$;

-- Fix 2: Enhance payment_events RLS policies to prevent user status manipulation
-- Drop all existing update policies
DROP POLICY IF EXISTS "Users can update payment events" ON public.payment_events;
DROP POLICY IF EXISTS "Admins can update payment events" ON public.payment_events;
DROP POLICY IF EXISTS "Users cannot update payment events" ON public.payment_events;
DROP POLICY IF EXISTS "Service role can update payment events" ON public.payment_events;

-- Users cannot update payment events at all (only insert)
CREATE POLICY "Users cannot update payment events"
ON public.payment_events FOR UPDATE
TO authenticated
USING (false);

-- Only admins can update payment events
CREATE POLICY "Admins can update payment events"
ON public.payment_events FOR UPDATE
TO authenticated
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- Service role can always update (for webhook processing)
CREATE POLICY "Service role can update payment events"
ON public.payment_events FOR UPDATE
TO service_role
USING (true)
WITH CHECK (true);

-- Fix 3: Add storage policies for payment-receipts bucket
-- Drop existing policies if any
DROP POLICY IF EXISTS "Users upload own receipts" ON storage.objects;
DROP POLICY IF EXISTS "Users view own receipts" ON storage.objects;
DROP POLICY IF EXISTS "Admins view all receipts" ON storage.objects;
DROP POLICY IF EXISTS "Prevent user deletion" ON storage.objects;

-- Users can only upload to their own folder
CREATE POLICY "Users upload own receipts"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'payment-receipts' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Users can only view their own receipts
CREATE POLICY "Users view own receipts"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'payment-receipts' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Admins can view all receipts
CREATE POLICY "Admins view all receipts"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'payment-receipts' AND
  is_admin(auth.uid())
);

-- Prevent users from deleting receipts (audit trail)
CREATE POLICY "Prevent user deletion"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'payment-receipts' AND
  is_admin(auth.uid())
);