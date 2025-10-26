-- Create generic receipts table for provider-agnostic payment receipts
CREATE TABLE IF NOT EXISTS public.receipts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider          TEXT NOT NULL,
  provider_txn_id   TEXT NOT NULL,
  plan_name         TEXT NOT NULL,
  interval          TEXT NULL,
  amount_cents      INTEGER NOT NULL,
  currency          TEXT NOT NULL,
  paid_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  period_start      TIMESTAMPTZ NULL,
  period_end        TIMESTAMPTZ NULL,
  payment_last4     TEXT NULL,
  payment_brand     TEXT NULL,
  extra             JSONB NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index for user queries
CREATE INDEX IF NOT EXISTS idx_receipts_user_paid ON public.receipts(user_id, paid_at DESC);

-- Enable RLS
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;

-- Users can read only their own receipts
CREATE POLICY receipts_read_own
ON public.receipts
FOR SELECT
USING (auth.uid() = user_id);

-- Admins can read all receipts
CREATE POLICY receipts_read_admin
ON public.receipts
FOR SELECT
USING (is_admin(auth.uid()));

-- Service role can insert receipts (for payment callbacks)
CREATE POLICY receipts_insert_server
ON public.receipts
FOR INSERT
WITH CHECK (true);

-- Drop old pdf_url column from payment_receipts if it exists
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'payment_receipts' 
    AND column_name = 'pdf_url'
  ) THEN
    ALTER TABLE public.payment_receipts DROP COLUMN pdf_url;
  END IF;
END $$;