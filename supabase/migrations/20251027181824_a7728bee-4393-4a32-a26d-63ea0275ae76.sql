-- Create plans table
CREATE TABLE IF NOT EXISTS public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  amount_minor integer NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  description text,
  is_active boolean DEFAULT true,
  purpl_product_id text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active plans"
ON public.plans FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins can manage plans"
ON public.plans FOR ALL
USING (is_admin(auth.uid()));

-- Create payments table (clean implementation)
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  reference text NOT NULL UNIQUE,
  method text NOT NULL,
  amount numeric NOT NULL,
  currency text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  provider_session_id text,
  provider_payment_id text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own payments"
ON public.payments FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all payments"
ON public.payments FOR SELECT
USING (is_admin(auth.uid()));

CREATE POLICY "Service role can manage payments"
ON public.payments FOR ALL
USING (auth.role() = 'service_role');

-- Remove old success/cancel path fields from payment_integration_settings
UPDATE public.payment_integration_settings
SET config = config - 'public_success_path' - 'public_cancel_path'
WHERE provider = 'purpl';

-- Insert sample plans (monthly, quarterly, yearly)
INSERT INTO public.plans (slug, name, amount_minor, currency, description) VALUES
  ('monthly', 'Monthly Plan', 1500, 'USD', 'Full access - billed monthly'),
  ('quarterly', 'Quarterly Plan', 4000, 'USD', 'Full access - billed quarterly (Save 11%)'),
  ('yearly', 'Yearly Plan', 15000, 'USD', 'Full access - billed yearly (Save 17%)')
ON CONFLICT (slug) DO NOTHING;