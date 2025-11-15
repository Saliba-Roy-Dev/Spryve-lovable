-- Create or update payments table for Purpl integration
CREATE TABLE IF NOT EXISTS public.payments_purpl (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text UNIQUE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  plan_key text NOT NULL CHECK (plan_key IN ('monthly','quarterly','yearly')),
  amount_cents integer NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL CHECK (status IN ('pending','paid','failed','canceled')) DEFAULT 'pending',
  reference text,
  paid_at timestamptz,
  raw_event jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_purpl_order_id ON public.payments_purpl(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_purpl_user_id ON public.payments_purpl(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_purpl_status ON public.payments_purpl(status);

-- Create receipts_purpl table
CREATE TABLE IF NOT EXISTS public.receipts_purpl (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES public.payments_purpl(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receipt_no text UNIQUE NOT NULL,
  issued_at timestamptz NOT NULL DEFAULT now(),
  billing_name text,
  billing_email text,
  line_description text NOT NULL,
  amount_cents integer NOT NULL,
  currency text NOT NULL DEFAULT 'USD'
);

CREATE INDEX IF NOT EXISTS idx_receipts_purpl_payment_id ON public.receipts_purpl(payment_id);
CREATE INDEX IF NOT EXISTS idx_receipts_purpl_user_id ON public.receipts_purpl(user_id);
CREATE INDEX IF NOT EXISTS idx_receipts_purpl_receipt_no ON public.receipts_purpl(receipt_no);

-- Enable RLS
ALTER TABLE public.payments_purpl ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipts_purpl ENABLE ROW LEVEL SECURITY;

-- RLS Policies for payments_purpl
DROP POLICY IF EXISTS payments_purpl_owner_select ON public.payments_purpl;
CREATE POLICY payments_purpl_owner_select ON public.payments_purpl
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS payments_purpl_admin_all ON public.payments_purpl;
CREATE POLICY payments_purpl_admin_all ON public.payments_purpl
  FOR ALL USING (is_admin(auth.uid()));

DROP POLICY IF EXISTS payments_purpl_service_all ON public.payments_purpl;
CREATE POLICY payments_purpl_service_all ON public.payments_purpl
  FOR ALL USING (auth.role() = 'service_role');

-- RLS Policies for receipts_purpl
DROP POLICY IF EXISTS receipts_purpl_owner_select ON public.receipts_purpl;
CREATE POLICY receipts_purpl_owner_select ON public.receipts_purpl
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS receipts_purpl_admin_all ON public.receipts_purpl;
CREATE POLICY receipts_purpl_admin_all ON public.receipts_purpl
  FOR ALL USING (is_admin(auth.uid()));

DROP POLICY IF EXISTS receipts_purpl_service_all ON public.receipts_purpl;
CREATE POLICY receipts_purpl_service_all ON public.receipts_purpl
  FOR ALL USING (auth.role() = 'service_role');

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_payments_purpl_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_payments_purpl_updated_at_trigger ON public.payments_purpl;
CREATE TRIGGER update_payments_purpl_updated_at_trigger
  BEFORE UPDATE ON public.payments_purpl
  FOR EACH ROW
  EXECUTE FUNCTION update_payments_purpl_updated_at();