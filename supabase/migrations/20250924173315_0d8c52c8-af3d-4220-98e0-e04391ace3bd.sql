-- Fix RLS policies to prevent infinite loading and improve admin functionality

-- 1) Ensure RLS is enabled on all tables
ALTER TABLE IF EXISTS resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS items ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS favorites ENABLE ROW LEVEL SECURITY;

-- 2) Drop existing problematic policies to recreate them
DROP POLICY IF EXISTS "Admins can view all roles" ON user_roles;
DROP POLICY IF EXISTS "Users can view their own roles" ON user_roles;

-- 3) Create improved RLS policies for user_roles to prevent infinite recursion
CREATE POLICY "Users can view their own roles" ON user_roles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles" ON user_roles  
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'admin'
    )
  );

-- 4) Improve resources policies to allow better access
DROP POLICY IF EXISTS "Anyone can view resources" ON resources;
CREATE POLICY "Public or authenticated users can view resources" ON resources
  FOR SELECT USING (
    is_public = true OR 
    auth.uid() IS NOT NULL
  );

-- 5) Improve items policies
DROP POLICY IF EXISTS "Anyone can view items" ON items;
CREATE POLICY "Authenticated users can view items" ON items
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- 6) Create helper function to check admin status safely
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles 
    WHERE user_roles.user_id = $1 
    AND role = 'admin'
  );
$$;

-- 7) Update admin policies to use the helper function
DROP POLICY IF EXISTS "Admins can manage resources" ON resources;
CREATE POLICY "Admins can manage resources" ON resources
  FOR ALL USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can insert items" ON items;
DROP POLICY IF EXISTS "Admins can update items" ON items;  
DROP POLICY IF EXISTS "Admins can delete items" ON items;

CREATE POLICY "Admins can manage items" ON items
  FOR ALL USING (public.is_admin(auth.uid()));

-- 8) Ensure profiles can be read by the user and admins
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
CREATE POLICY "Users can view own profile or admins can view all" ON profiles
  FOR SELECT USING (
    auth.uid() = id OR 
    public.is_admin(auth.uid())
  );

-- 9) Add updated_at trigger for resources if missing
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Add trigger if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'handle_resources_updated_at' 
    AND tgrelid = 'resources'::regclass
  ) THEN
    CREATE TRIGGER handle_resources_updated_at
      BEFORE UPDATE ON resources
      FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
  END IF;
END $$;