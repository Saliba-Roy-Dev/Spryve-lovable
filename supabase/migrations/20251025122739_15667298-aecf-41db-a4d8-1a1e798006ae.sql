-- Add verification fields to payment_events table
ALTER TABLE public.payment_events
ADD COLUMN IF NOT EXISTS provider_payment_id text,
ADD COLUMN IF NOT EXISTS secret_message text,
ADD COLUMN IF NOT EXISTS secret_hash text,
ADD COLUMN IF NOT EXISTS nonce text,
ADD COLUMN IF NOT EXISTS verified_at timestamp with time zone;

-- Add index for faster lookups by provider_payment_id
CREATE INDEX IF NOT EXISTS idx_payment_events_provider_id 
ON public.payment_events(provider_payment_id);

-- Add index for reference lookups
CREATE INDEX IF NOT EXISTS idx_payment_events_reference 
ON public.payment_events(subscription_id, status);