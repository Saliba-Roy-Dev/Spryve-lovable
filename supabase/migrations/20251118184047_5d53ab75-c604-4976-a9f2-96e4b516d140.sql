-- Create payment_links table to track Purpl order mappings
CREATE TABLE IF NOT EXISTS public.payment_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_key TEXT NOT NULL CHECK (plan_key IN ('monthly', 'quarterly', 'yearly')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.payment_links ENABLE ROW LEVEL SECURITY;

-- Admins can view all payment links
CREATE POLICY "Admins can view all payment links"
  ON public.payment_links
  FOR SELECT
  USING (is_admin(auth.uid()));

-- Service role can insert payment links
CREATE POLICY "Service role can insert payment links"
  ON public.payment_links
  FOR INSERT
  WITH CHECK (true);

-- Create index for faster lookups
CREATE INDEX idx_payment_links_order_id ON public.payment_links(order_id);
CREATE INDEX idx_payment_links_user_id ON public.payment_links(user_id);