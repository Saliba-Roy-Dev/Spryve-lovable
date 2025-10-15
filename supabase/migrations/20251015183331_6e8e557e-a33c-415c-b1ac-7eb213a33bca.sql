-- Add description column to resources table
ALTER TABLE public.resources
ADD COLUMN description text;