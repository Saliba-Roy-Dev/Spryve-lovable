-- Create waitlist table for coming soon email captures
CREATE TABLE public.waitlist (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL, -- 'programs', 'resources', 'subscription'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert into waitlist (public access for coming soon page)
CREATE POLICY "Anyone can subscribe to waitlist" 
ON public.waitlist 
FOR INSERT 
WITH CHECK (true);

-- Allow admins to view all waitlist entries
CREATE POLICY "Admins can view all waitlist entries" 
ON public.waitlist 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));