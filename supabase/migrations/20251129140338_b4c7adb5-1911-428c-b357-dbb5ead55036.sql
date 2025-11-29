-- Fix search_path for clean_expired_unsubscribe_tokens function
CREATE OR REPLACE FUNCTION clean_expired_unsubscribe_tokens()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.unsubscribe_tokens
  WHERE expires_at < now();
END;
$$;