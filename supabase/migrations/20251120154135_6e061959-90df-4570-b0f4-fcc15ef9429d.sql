-- Add DELETE policy for admins to clear analytics data
DROP POLICY IF EXISTS "Admins can delete analytics events" ON analytics_events;

CREATE POLICY "Admins can delete analytics events"
  ON analytics_events
  FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));