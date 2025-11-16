-- Enable realtime for analytics_events table
ALTER TABLE public.analytics_events REPLICA IDENTITY FULL;

-- Add the table to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.analytics_events;