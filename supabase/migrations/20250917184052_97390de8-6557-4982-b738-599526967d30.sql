-- First, make resource_id nullable so we can have program-only favorites
ALTER TABLE public.favorites ALTER COLUMN resource_id DROP NOT NULL;

-- Add a check constraint to ensure exactly one of resource_id or program_id is set
ALTER TABLE public.favorites ADD CONSTRAINT favorites_resource_xor_program 
CHECK (
  (resource_id IS NOT NULL AND program_id IS NULL) OR 
  (resource_id IS NULL AND program_id IS NOT NULL)
);

-- Create an index for better performance on program_id queries
CREATE INDEX IF NOT EXISTS idx_favorites_program_id ON public.favorites(program_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user_program ON public.favorites(user_id, program_id);

-- Add a computed column for resource_type (virtual column for easier querying)
-- This will help identify the type of favorite without complex joins
CREATE OR REPLACE FUNCTION public.get_favorite_type(fav public.favorites)
RETURNS text AS $$
BEGIN
  IF fav.resource_id IS NOT NULL THEN
    RETURN 'resource';
  ELSIF fav.program_id IS NOT NULL THEN
    RETURN 'program';
  ELSE
    RETURN 'unknown';
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;