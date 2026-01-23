-- Create user_preferences table for syncing UI preferences
CREATE TABLE public.user_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  anon_id TEXT,
  theme TEXT DEFAULT 'system',
  language TEXT DEFAULT 'en',
  filters_programs JSONB DEFAULT '{}',
  filters_resources JSONB DEFAULT '{}',
  view_mode TEXT DEFAULT 'comfortable',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT user_or_anon CHECK (user_id IS NOT NULL OR anon_id IS NOT NULL)
);

-- Enable RLS
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Users can manage their own preferences
CREATE POLICY "Users can view own preferences"
  ON public.user_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON public.user_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id OR (user_id IS NULL AND anon_id IS NOT NULL));

CREATE POLICY "Users can update own preferences"
  ON public.user_preferences FOR UPDATE
  USING (auth.uid() = user_id);

-- Anonymous users can insert with anon_id
CREATE POLICY "Anon can insert preferences"
  ON public.user_preferences FOR INSERT
  WITH CHECK (user_id IS NULL AND anon_id IS NOT NULL);

-- Index for fast lookups
CREATE INDEX idx_user_preferences_user_id ON public.user_preferences(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX idx_user_preferences_anon_id ON public.user_preferences(anon_id) WHERE anon_id IS NOT NULL;

-- Auto-update updated_at
CREATE TRIGGER set_user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();