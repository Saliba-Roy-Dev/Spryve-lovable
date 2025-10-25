-- Create payment_integration_settings table for admin-managed Purpl config
CREATE TABLE IF NOT EXISTS public.payment_integration_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL DEFAULT 'purpl',
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by uuid REFERENCES auth.users(id),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT unique_provider UNIQUE (provider)
);

-- Enable RLS
ALTER TABLE public.payment_integration_settings ENABLE ROW LEVEL SECURITY;

-- Admin-only policies
CREATE POLICY "Admins can manage payment settings"
ON public.payment_integration_settings
FOR ALL
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- Create index
CREATE INDEX IF NOT EXISTS idx_payment_settings_provider 
ON public.payment_integration_settings(provider);

-- Add trigger for updated_at
CREATE TRIGGER update_payment_integration_settings_updated_at
BEFORE UPDATE ON public.payment_integration_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();