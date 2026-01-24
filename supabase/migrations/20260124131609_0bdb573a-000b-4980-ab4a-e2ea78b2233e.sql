-- Fix overly permissive RLS on unsubscribe_tokens
-- Change from USING (true) to explicit service_role check

-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Service role can manage unsubscribe tokens" ON public.unsubscribe_tokens;

-- Create a more explicit policy that checks for service_role
CREATE POLICY "Service role can manage unsubscribe tokens"
  ON public.unsubscribe_tokens
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');