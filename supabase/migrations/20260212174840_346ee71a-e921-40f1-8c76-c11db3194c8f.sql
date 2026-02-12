
-- Add new columns to webhook_events for better tracking and management
ALTER TABLE public.webhook_events 
  ADD COLUMN IF NOT EXISTS event_type text DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS merchant_reference text,
  ADD COLUMN IF NOT EXISTS received_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'processed',
  ADD COLUMN IF NOT EXISTS notes text;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_webhook_events_order_id ON public.webhook_events(order_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_event_type ON public.webhook_events(event_type);
CREATE INDEX IF NOT EXISTS idx_webhook_events_status ON public.webhook_events(status);

-- Allow admins to update webhook events (for notes/status editing)
CREATE POLICY "Admins can update webhook events"
  ON public.webhook_events
  FOR UPDATE
  USING (is_admin(auth.uid()));

-- Allow admins to delete webhook events  
CREATE POLICY "Admins can delete webhook events"
  ON public.webhook_events
  FOR DELETE
  USING (is_admin(auth.uid()));
