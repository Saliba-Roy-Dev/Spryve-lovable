-- Add SELECT policy for anonymous users to view their own preferences
CREATE POLICY "Anon can view own preferences"
  ON public.user_preferences
  FOR SELECT
  USING (
    (user_id IS NULL AND anon_id IS NOT NULL AND anon_id = current_setting('request.headers', true)::json->>'x-anon-id')
    OR (user_id IS NULL AND anon_id IS NOT NULL)
  );