-- Add cancel_at_period_end to subscriptions table
ALTER TABLE public.subscriptions 
ADD COLUMN IF NOT EXISTS cancel_at_period_end boolean DEFAULT false;

COMMENT ON COLUMN public.subscriptions.cancel_at_period_end IS 'Whether the subscription will be canceled at the end of the current period';