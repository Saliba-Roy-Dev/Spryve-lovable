-- Tighten payment_events so users cannot insert arbitrary payment verification data client-side.
-- The web app now creates payment events via the server-side edge function (service role).

-- Ensure RLS is enabled and forced
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events FORCE ROW LEVEL SECURITY;

-- Remove direct user INSERT policy (if present)
DROP POLICY IF EXISTS "Users can create their own payment events" ON public.payment_events;

-- Allow only service role to insert payment events
CREATE POLICY "Service role can insert payment events"
ON public.payment_events
FOR INSERT
WITH CHECK ((SELECT auth.role() AS role) = 'service_role');

-- Optional: constrain method to known values to reduce malicious payloads
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'payment_events_method_allowed'
  ) THEN
    ALTER TABLE public.payment_events
      ADD CONSTRAINT payment_events_method_allowed
      CHECK (method IN ('OMT','WISH','PURPL','BANK_TRANSFER'));
  END IF;
END $$;
