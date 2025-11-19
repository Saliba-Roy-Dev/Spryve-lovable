-- Ensure payments table has proper structure for idempotency
DO $$ 
BEGIN
  -- Add purpl_order_id column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payments' AND column_name = 'purpl_order_id') 
  THEN
    ALTER TABLE public.payments ADD COLUMN purpl_order_id text UNIQUE;
  END IF;

  -- Add purpl_payment_id column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payments' AND column_name = 'purpl_payment_id') 
  THEN
    ALTER TABLE public.payments ADD COLUMN purpl_payment_id text;
  END IF;

  -- Add raw column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payments' AND column_name = 'raw') 
  THEN
    ALTER TABLE public.payments ADD COLUMN raw jsonb;
  END IF;
END $$;

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_payments_purpl_order_id ON public.payments(purpl_order_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON public.subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);

-- Update subscriptions plan_id to be UUID type
ALTER TABLE public.subscriptions 
  ALTER COLUMN plan_id TYPE uuid USING plan_id::uuid;

-- Webhook events tracking for idempotency
CREATE TABLE IF NOT EXISTS public.webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  event_id text NOT NULL UNIQUE,
  order_id text,
  payload jsonb,
  processed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_webhook_events_event_id ON public.webhook_events(event_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_order_id ON public.webhook_events(order_id);

-- RLS for webhook_events
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

-- Drop and recreate service role policy for payments
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Service role full access to payments" ON public.payments;
  CREATE POLICY "Service role full access to payments"
    ON public.payments FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);
EXCEPTION 
  WHEN duplicate_object THEN NULL;
END $$;

-- Drop and recreate service role policy for webhook_events
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Service role can manage webhook events" ON public.webhook_events;
  CREATE POLICY "Service role can manage webhook events"
    ON public.webhook_events FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);
EXCEPTION 
  WHEN duplicate_object THEN NULL;
END $$;