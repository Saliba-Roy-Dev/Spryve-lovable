-- Fix newsletter_subscribers DELETE policy to only allow users to delete their own email
-- The current policy allows ANY authenticated user to delete ANY record due to the 
-- incorrect condition: (auth.uid() = user_id) OR (auth.uid() IS NOT NULL)
-- The second part allows ANY authenticated user to delete ANY record.

DROP POLICY IF EXISTS "Users can unsubscribe from newsletter" ON public.newsletter_subscribers;

-- Create a proper policy that only allows:
-- 1. Users to delete their own record (if user_id matches)
-- 2. Service role for admin operations
CREATE POLICY "Users can only unsubscribe own email"
ON public.newsletter_subscribers
FOR DELETE
USING (
  -- User can delete if the record has their user_id
  (auth.uid() = user_id)
  OR
  -- Service role can delete any record (for admin unsubscribe operations)
  (auth.role() = 'service_role'::text)
);