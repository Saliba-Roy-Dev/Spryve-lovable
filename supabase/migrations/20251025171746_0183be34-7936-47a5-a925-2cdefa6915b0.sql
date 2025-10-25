-- Create payment_receipts table
CREATE TABLE IF NOT EXISTS public.payment_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number TEXT UNIQUE NOT NULL,
  payment_id UUID NOT NULL REFERENCES public.payment_events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  pdf_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_receipts_number ON public.payment_receipts(receipt_number);
CREATE INDEX IF NOT EXISTS idx_payment_receipts_payment_id ON public.payment_receipts(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_receipts_user_id ON public.payment_receipts(user_id);

-- Enable RLS
ALTER TABLE public.payment_receipts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own receipts"
  ON public.payment_receipts
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all receipts"
  ON public.payment_receipts
  FOR SELECT
  USING (is_admin(auth.uid()));

-- Service role only for mutations (handled by edge functions)
CREATE POLICY "Service role can manage receipts"
  ON public.payment_receipts
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');