-- Add industries column to resources table
ALTER TABLE public.resources ADD COLUMN IF NOT EXISTS industries text[];

-- Create GIN index for efficient array queries
CREATE INDEX IF NOT EXISTS idx_resources_industries_gin ON public.resources USING gin (industries);

-- Create view returning distinct industries
CREATE OR REPLACE VIEW public.resource_industries AS
SELECT DISTINCT industry
FROM (
  SELECT trim(unnest(industries)) as industry
  FROM public.resources
  WHERE industries IS NOT NULL 
    AND array_length(industries, 1) > 0
) t
WHERE industry <> ''
ORDER BY industry;