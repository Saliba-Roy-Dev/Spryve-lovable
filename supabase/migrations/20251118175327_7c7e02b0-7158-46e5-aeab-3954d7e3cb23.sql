-- ================================================
-- UNIFIED PAYMENT SYSTEM REFACTORING
-- ================================================

-- 1. Ensure payments table has all required fields
ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS plan_id UUID REFERENCES public.plans(id),
  ADD COLUMN IF NOT EXISTS provider TEXT DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS paid_at TIMESTAMP WITH TIME ZONE;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_payments_provider_payment_id ON public.payments(provider_payment_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_status ON public.payments(user_id, status);

-- 2. Ensure receipts table has all required fields for unified receipts
ALTER TABLE public.receipts
  ADD COLUMN IF NOT EXISTS payment_id UUID REFERENCES public.payments(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_receipts_payment_id ON public.receipts(payment_id);

-- 3. Create trigger to auto-update payments.updated_at
CREATE OR REPLACE FUNCTION update_payments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS update_payments_timestamp ON public.payments;
CREATE TRIGGER update_payments_timestamp
  BEFORE UPDATE ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION update_payments_updated_at();

-- 4. Add RLS policies for payments table
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own payments" ON public.payments;
CREATE POLICY "Users can view own payments" 
  ON public.payments FOR SELECT
  USING (auth.uid() = user_id OR is_admin(auth.uid()));

DROP POLICY IF EXISTS "Users can insert own payments" ON public.payments;
CREATE POLICY "Users can insert own payments"
  ON public.payments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage payments" ON public.payments;
CREATE POLICY "Service role can manage payments"
  ON public.payments FOR ALL
  USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS "Admins can manage payments" ON public.payments;
CREATE POLICY "Admins can manage payments"
  ON public.payments FOR ALL
  USING (is_admin(auth.uid()));

-- 5. Migrate data from payments_purpl to payments (if any exists)
INSERT INTO public.payments (
  user_id,
  provider,
  provider_payment_id,
  status,
  amount,
  currency,
  reference,
  metadata,
  created_at,
  updated_at,
  paid_at
)
SELECT 
  user_id,
  'purpl',
  order_id,
  CASE 
    WHEN status = 'paid' THEN 'completed'
    WHEN status = 'pending' THEN 'pending'
    WHEN status = 'failed' THEN 'failed'
    ELSE 'cancelled'
  END,
  amount_cents / 100.0,
  currency,
  reference,
  raw_event,
  created_at,
  updated_at,
  paid_at
FROM public.payments_purpl
WHERE NOT EXISTS (
  SELECT 1 FROM public.payments p 
  WHERE p.provider_payment_id = payments_purpl.order_id 
  AND p.provider = 'purpl'
)
ON CONFLICT DO NOTHING;

-- 6. Migrate data from receipts_purpl to receipts (if any exists)
INSERT INTO public.receipts (
  user_id,
  provider,
  provider_txn_id,
  plan_name,
  amount_cents,
  currency,
  paid_at,
  extra
)
SELECT 
  user_id,
  'purpl',
  receipt_no,
  line_description,
  amount_cents,
  currency,
  issued_at,
  jsonb_build_object(
    'billing_name', billing_name,
    'billing_email', billing_email
  )
FROM public.receipts_purpl
WHERE NOT EXISTS (
  SELECT 1 FROM public.receipts r 
  WHERE r.provider_txn_id = receipts_purpl.receipt_no
)
ON CONFLICT DO NOTHING;

-- 7. Drop unused/redundant tables
DROP TABLE IF EXISTS public.payments_purpl CASCADE;
DROP TABLE IF EXISTS public.receipts_purpl CASCADE;
DROP TABLE IF EXISTS public.payment_links CASCADE;
DROP TABLE IF EXISTS public.payment_receipts CASCADE;

-- 8. Create view for backwards compatibility (temporary)
CREATE OR REPLACE VIEW public.payment_links_view AS
SELECT 
  provider_payment_id as order_id,
  user_id,
  metadata->>'plan_key' as plan_key,
  created_at
FROM public.payments
WHERE provider = 'purpl';

COMMENT ON VIEW public.payment_links_view IS 'Temporary compatibility view for payment_links. Use payments table directly.';