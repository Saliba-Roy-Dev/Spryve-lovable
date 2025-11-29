-- Create coming_soon_features table
CREATE TABLE IF NOT EXISTS public.coming_soon_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  icon text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  priority integer NOT NULL DEFAULT 100,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.coming_soon_features ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Admins can manage coming soon features"
  ON public.coming_soon_features
  FOR ALL
  USING (can_edit_content(auth.uid()))
  WITH CHECK (can_edit_content(auth.uid()));

CREATE POLICY "Anyone can view active coming soon features"
  ON public.coming_soon_features
  FOR SELECT
  USING (is_active = true);

-- Trigger for updated_at
CREATE TRIGGER set_coming_soon_features_updated_at
  BEFORE UPDATE ON public.coming_soon_features
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Insert default features
INSERT INTO public.coming_soon_features (icon, title, description, priority) VALUES
  ('Sparkles', 'New Startup Tools', 'Innovative resources and utilities designed to streamline your entrepreneurial workflow and boost productivity.', 1),
  ('Compass', 'Deeper Insights', 'Advanced analytics and personalized recommendations to help you discover the perfect opportunities for your venture.', 2),
  ('TrendingUp', 'Enhanced Learning Experience', 'Expanded educational content and interactive guides to accelerate your startup knowledge and skills.', 3);