-- Create table for user cookie consents
CREATE TABLE public.user_cookie_consents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  anon_id TEXT,
  necessary BOOLEAN NOT NULL DEFAULT true,
  preferences BOOLEAN NOT NULL DEFAULT false,
  analytics BOOLEAN NOT NULL DEFAULT false,
  consent_version TEXT NOT NULL DEFAULT 'v1',
  consented_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT user_or_anon CHECK (user_id IS NOT NULL OR anon_id IS NOT NULL)
);

-- Create index for faster lookups
CREATE INDEX idx_user_cookie_consents_user_id ON public.user_cookie_consents(user_id);
CREATE INDEX idx_user_cookie_consents_anon_id ON public.user_cookie_consents(anon_id);

-- Enable RLS
ALTER TABLE public.user_cookie_consents ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own consent
CREATE POLICY "Users can read own consent"
  ON public.user_cookie_consents
  FOR SELECT
  USING (
    (auth.uid() IS NOT NULL AND user_id = auth.uid())
    OR (auth.uid() IS NULL AND anon_id IS NOT NULL)
  );

-- Policy: Users can insert their own consent
CREATE POLICY "Users can insert own consent"
  ON public.user_cookie_consents
  FOR INSERT
  WITH CHECK (
    (auth.uid() IS NOT NULL AND user_id = auth.uid())
    OR (auth.uid() IS NULL AND anon_id IS NOT NULL AND user_id IS NULL)
  );

-- Policy: Users can update their own consent
CREATE POLICY "Users can update own consent"
  ON public.user_cookie_consents
  FOR UPDATE
  USING (auth.uid() IS NOT NULL AND user_id = auth.uid())
  WITH CHECK (auth.uid() IS NOT NULL AND user_id = auth.uid());

-- Policy: Service role can manage all consents (for migration)
CREATE POLICY "Service role full access consents"
  ON public.user_cookie_consents
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Create table for privacy-safe analytics events
CREATE TABLE public.user_analytics_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  anon_id TEXT,
  event_name TEXT NOT NULL,
  path TEXT,
  meta JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT analytics_user_or_anon CHECK (user_id IS NOT NULL OR anon_id IS NOT NULL)
);

-- Create indexes for analytics
CREATE INDEX idx_user_analytics_events_user_id ON public.user_analytics_events(user_id);
CREATE INDEX idx_user_analytics_events_anon_id ON public.user_analytics_events(anon_id);
CREATE INDEX idx_user_analytics_events_event_name ON public.user_analytics_events(event_name);
CREATE INDEX idx_user_analytics_events_created_at ON public.user_analytics_events(created_at);

-- Enable RLS
ALTER TABLE public.user_analytics_events ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can insert analytics events (with proper constraints)
CREATE POLICY "Insert analytics events"
  ON public.user_analytics_events
  FOR INSERT
  WITH CHECK (
    (auth.uid() IS NOT NULL AND user_id = auth.uid())
    OR (auth.uid() IS NULL AND anon_id IS NOT NULL AND user_id IS NULL)
  );

-- Policy: Admins can read all analytics
CREATE POLICY "Admins can read analytics"
  ON public.user_analytics_events
  FOR SELECT
  USING (is_admin(auth.uid()));

-- Policy: Service role full access
CREATE POLICY "Service role full access analytics"
  ON public.user_analytics_events
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Trigger for updated_at on consents
CREATE TRIGGER update_user_cookie_consents_updated_at
  BEFORE UPDATE ON public.user_cookie_consents
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();