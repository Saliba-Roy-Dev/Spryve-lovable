-- Add unsubscribe tracking table
CREATE TABLE IF NOT EXISTS public.newsletter_unsubscribes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  user_id uuid,
  reason text,
  feedback text,
  unsubscribed_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.newsletter_unsubscribes ENABLE ROW LEVEL SECURITY;

-- Create policy for service role to insert unsubscribe records
CREATE POLICY "Service role can manage unsubscribe records"
  ON public.newsletter_unsubscribes
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Create policy for admins to view unsubscribe records
CREATE POLICY "Admins can view unsubscribe records"
  ON public.newsletter_unsubscribes
  FOR SELECT
  USING (is_admin(auth.uid()));

-- Create indexes for analytics queries
CREATE INDEX idx_newsletter_unsubscribes_unsubscribed_at ON public.newsletter_unsubscribes(unsubscribed_at DESC);
CREATE INDEX idx_newsletter_unsubscribes_reason ON public.newsletter_unsubscribes(reason);
CREATE INDEX idx_newsletter_unsubscribes_email ON public.newsletter_unsubscribes(email);

-- Add reason to unsubscribe_tokens table
ALTER TABLE public.unsubscribe_tokens 
ADD COLUMN IF NOT EXISTS reason text,
ADD COLUMN IF NOT EXISTS feedback text;