-- Fix search_path for set_updated_at function
-- This prevents potential privilege escalation by ensuring the function
-- operates only within the public schema

DROP FUNCTION IF EXISTS public.set_updated_at();

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
begin 
  new.updated_at = now(); 
  return new; 
end;
$function$;