-- Create resources table
CREATE TABLE public.resources (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_desc TEXT NOT NULL,
  logo_url TEXT,
  kind TEXT NOT NULL CHECK (kind IN ('business-tools', 'ai-tools', 'podcasts')),
  external_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create favorites table  
CREATE TABLE public.favorites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  resource_id UUID NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, resource_id)
);

-- Create signup_info table
CREATE TABLE public.signup_info (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  full_name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age >= 14 AND age <= 120),
  country TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  industry TEXT,
  startup_name TEXT,
  brief TEXT NOT NULL CHECK (LENGTH(brief) <= 50),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;  
ALTER TABLE public.signup_info ENABLE ROW LEVEL SECURITY;

-- RLS policies for resources (public readable)
CREATE POLICY "Anyone can view resources" 
ON public.resources 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage resources" 
ON public.resources 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS policies for favorites (user-specific)
CREATE POLICY "Users can view their own favorites" 
ON public.favorites 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own favorites" 
ON public.favorites 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own favorites" 
ON public.favorites 
FOR DELETE 
USING (auth.uid() = user_id);

-- RLS policies for signup_info (user-specific)
CREATE POLICY "Users can view their own signup info" 
ON public.signup_info 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Anyone can create signup info" 
ON public.signup_info 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can view all signup info" 
ON public.signup_info 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add trigger for updated_at on resources
CREATE TRIGGER update_resources_updated_at
BEFORE UPDATE ON public.resources
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample data
INSERT INTO public.resources (slug, title, short_desc, logo_url, kind, external_url) VALUES
('chatgpt', 'ChatGPT', 'AI-powered conversational assistant for content creation and problem-solving', '/logos/chatgpt.png', 'ai-tools', 'https://chat.openai.com'),
('claude', 'Claude AI', 'Advanced AI assistant for analysis, writing, and coding tasks', '/logos/claude.png', 'ai-tools', 'https://claude.ai'),
('midjourney', 'Midjourney', 'AI image generation tool for creating stunning visual content', '/logos/midjourney.png', 'ai-tools', 'https://midjourney.com'),

('notion', 'Notion', 'All-in-one workspace for notes, docs, and project management', '/logos/notion.png', 'business-tools', 'https://notion.so'),
('airtable', 'Airtable', 'Database-spreadsheet hybrid for organizing business data', '/logos/airtable.png', 'business-tools', 'https://airtable.com'),
('slack', 'Slack', 'Team communication platform for seamless collaboration', '/logos/slack.png', 'business-tools', 'https://slack.com'),

('how-i-built-this', 'How I Built This', 'NPR podcast featuring stories behind successful companies', '/logos/hibt.png', 'podcasts', 'https://www.npr.org/podcasts/510313/how-i-built-this'),
('masters-of-scale', 'Masters of Scale', 'Reid Hoffman explores how companies scale from startup to success', '/logos/mos.png', 'podcasts', 'https://mastersofscale.com'),
('the-tim-ferriss-show', 'The Tim Ferriss Show', 'Interviews with world-class performers to decode their routines', '/logos/tfs.png', 'podcasts', 'https://tim.blog/podcast');