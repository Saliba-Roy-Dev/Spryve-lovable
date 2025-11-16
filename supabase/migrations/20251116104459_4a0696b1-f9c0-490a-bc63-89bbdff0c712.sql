-- =====================================================
-- ADMIN MANAGEMENT REFACTOR: Single source of truth
-- =====================================================

-- 1) Create the canonical admin_users table
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_by UUID REFERENCES auth.users(id)
);

-- 2) Enable RLS on admin_users
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- 3) RLS Policies: Only admins can see/manage admins
CREATE POLICY "admin_users_select_admins_only"
ON public.admin_users
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users au
    WHERE au.user_id = auth.uid()
  )
);

CREATE POLICY "admin_users_write_admins_only"
ON public.admin_users
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users au
    WHERE au.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.admin_users au
    WHERE au.user_id = auth.uid()
  )
);

-- 4) Backfill existing admins from user_roles table
INSERT INTO public.admin_users (user_id, role, created_at)
SELECT 
  user_id, 
  'admin'::text,
  created_at
FROM public.user_roles
WHERE role = 'admin'
ON CONFLICT (user_id) DO NOTHING;

-- 5) Replace the is_admin function to use admin_users (no DROP, just replace)
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = $1
  );
$$;

-- 6) Mark old tables as deprecated (comments only, keep data)
COMMENT ON TABLE public.user_roles IS 'DEPRECATED: Admin checks now use admin_users table. This table is kept for historical data only.';

-- Note: The is_admin function now points to admin_users, so ALL existing RLS policies 
-- that use is_admin(auth.uid()) will automatically use the new admin_users table.
-- No policy changes needed - they all go through the is_admin function.