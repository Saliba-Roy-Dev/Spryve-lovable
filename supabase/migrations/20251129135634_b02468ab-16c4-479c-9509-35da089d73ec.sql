-- Add categories column to newsletter_issues table
ALTER TABLE public.newsletter_issues
ADD COLUMN categories TEXT[] DEFAULT '{}';

-- Create index for better performance on category queries
CREATE INDEX idx_newsletter_issues_categories ON public.newsletter_issues USING GIN(categories);