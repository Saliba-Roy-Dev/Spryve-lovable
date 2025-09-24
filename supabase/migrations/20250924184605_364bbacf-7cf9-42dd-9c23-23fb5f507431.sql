-- Create programs table
CREATE TABLE public.programs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT,
  title TEXT,
  description TEXT,
  short_desc TEXT,
  category TEXT,
  location TEXT,
  industry TEXT,
  sub_industry TEXT,
  logo_url TEXT,
  cover_url TEXT,
  deadline TIMESTAMP WITH TIME ZONE,
  start_date TIMESTAMP WITH TIME ZONE,
  is_public BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  tags TEXT[],
  created_by UUID REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Public programs are viewable by everyone" 
ON public.programs 
FOR SELECT 
USING (is_public = true);

CREATE POLICY "Authenticated users can view all programs" 
ON public.programs 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage programs" 
ON public.programs 
FOR ALL 
USING (is_admin(auth.uid()));

-- Add trigger for updated_at
CREATE TRIGGER update_programs_updated_at
BEFORE UPDATE ON public.programs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some sample data
INSERT INTO public.programs (slug, title, short_desc, category, location, industry, logo_url, deadline, is_public) VALUES
('y-combinator', 'Y Combinator', 'The world''s most successful startup accelerator. We''ve funded over 3,000 startups including Airbnb, Dropbox, Stripe, and Reddit.', 'accelerator', 'Silicon Valley', 'Technology', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&h=100&fit=crop&crop=center', '2024-10-15 23:59:59', true),
('techstars', 'Techstars', 'A worldwide network that helps entrepreneurs succeed. Access to mentors, investors, and a lifelong network of entrepreneurs.', 'accelerator', 'Multiple Cities', 'Technology', 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=100&h=100&fit=crop&crop=center', '2024-11-30 23:59:59', true),
('slush-competition', 'SLUSH Startup Competition', 'Europe''s leading startup competition bringing together the most promising startups, investors, and tech talent.', 'competition', 'Helsinki', 'SaaS', 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=100&h=100&fit=crop&crop=center', '2024-09-20 23:59:59', true),
('station-f', 'Station F', 'The world''s biggest startup campus located in Paris. Home to 1,000+ startups and 30+ startup programs.', 'incubator', 'Paris', 'FinTech', 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=100&h=100&fit=crop&crop=center', '2024-12-15 23:59:59', true);