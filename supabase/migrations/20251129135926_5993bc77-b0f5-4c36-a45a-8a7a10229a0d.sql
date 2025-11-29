-- Add user_id to newsletter_subscribers for better tracking (optional, can be null for anonymous subscriptions)
ALTER TABLE public.newsletter_subscribers
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create index for better performance
CREATE INDEX idx_newsletter_subscribers_user_id ON public.newsletter_subscribers(user_id);

-- Update RLS policies to allow users to unsubscribe
CREATE POLICY "Users can unsubscribe from newsletter"
ON public.newsletter_subscribers
FOR DELETE
USING (
  auth.uid() = user_id 
  OR auth.uid() IS NOT NULL
);