-- Create table for unsubscribe confirmation tokens
CREATE TABLE IF NOT EXISTS public.unsubscribe_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  token text NOT NULL UNIQUE,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  expires_at timestamp with time zone NOT NULL DEFAULT (now() + interval '24 hours')
);

-- Enable RLS
ALTER TABLE public.unsubscribe_tokens ENABLE ROW LEVEL SECURITY;

-- Create policy to allow service role to manage tokens
CREATE POLICY "Service role can manage unsubscribe tokens"
  ON public.unsubscribe_tokens
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Create index on token for fast lookups
CREATE INDEX idx_unsubscribe_tokens_token ON public.unsubscribe_tokens(token);

-- Create index on expires_at for cleanup
CREATE INDEX idx_unsubscribe_tokens_expires_at ON public.unsubscribe_tokens(expires_at);

-- Function to clean up expired tokens
CREATE OR REPLACE FUNCTION clean_expired_unsubscribe_tokens()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public.unsubscribe_tokens
  WHERE expires_at < now();
END;
$$;