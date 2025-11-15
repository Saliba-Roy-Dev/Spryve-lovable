-- Create contact_settings table for centralized contact information
CREATE TABLE public.contact_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value text NOT NULL,
  label text NOT NULL,
  category text NOT NULL DEFAULT 'general',
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE public.contact_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read contact settings
CREATE POLICY "Anyone can view contact settings"
ON public.contact_settings
FOR SELECT
USING (true);

-- Only admins can manage contact settings
CREATE POLICY "Admins can manage contact settings"
ON public.contact_settings
FOR ALL
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- Add trigger for updated_at
CREATE TRIGGER update_contact_settings_updated_at
BEFORE UPDATE ON public.contact_settings
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Insert default contact information
INSERT INTO public.contact_settings (key, value, label, category) VALUES
  ('phone', '+961 76 530 993', 'Phone Number', 'contact'),
  ('email', 'info@ignitiaglobal.com', 'Email Address', 'contact'),
  ('address', '', 'Physical Address', 'contact'),
  ('scheduler_url', 'https://calendly.com/ignitiaglobal-info/meet-with-ignitia-team', 'Scheduler URL', 'links');