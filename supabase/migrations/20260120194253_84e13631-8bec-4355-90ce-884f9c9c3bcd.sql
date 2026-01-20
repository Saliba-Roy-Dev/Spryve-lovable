-- Create a trigger to prevent non-admin users from modifying is_premium and premium_until fields
-- Only admins and service role (webhooks) can modify these fields

CREATE OR REPLACE FUNCTION public.protect_premium_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow if user is admin
  IF is_admin(auth.uid()) THEN
    RETURN NEW;
  END IF;
  
  -- Allow if called from service role (no auth.uid, like webhooks)
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;
  
  -- For regular users, prevent changes to premium fields
  IF OLD.is_premium IS DISTINCT FROM NEW.is_premium THEN
    RAISE EXCEPTION 'Cannot modify is_premium field directly';
  END IF;
  
  IF OLD.premium_until IS DISTINCT FROM NEW.premium_until THEN
    RAISE EXCEPTION 'Cannot modify premium_until field directly';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create the trigger on the profiles table
DROP TRIGGER IF EXISTS protect_premium_fields_trigger ON public.profiles;
CREATE TRIGGER protect_premium_fields_trigger
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_premium_fields();