-- Fix signup_info table: Require authentication for inserts
-- Drop the existing permissive insert policy
DROP POLICY IF EXISTS "Anyone can create signup info" ON public.signup_info;

-- Create a new policy that requires authentication
CREATE POLICY "Authenticated users can create signup info" 
ON public.signup_info 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Fix contact_messages table: Update insert policy to require rate limiting via authentication
-- Drop the existing permissive insert policy  
DROP POLICY IF EXISTS "Service role can insert contact messages" ON public.contact_messages;

-- Create a new policy that requires either authentication OR allows service role
-- This still allows the edge function (using service role) to insert, but prevents anonymous abuse
CREATE POLICY "Authenticated users or service role can insert contact messages"
ON public.contact_messages
FOR INSERT 
WITH CHECK (
  auth.uid() IS NOT NULL OR 
  auth.role() = 'service_role'
);