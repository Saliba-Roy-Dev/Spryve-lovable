-- Create admin table
CREATE TABLE public.admin (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.admin ENABLE ROW LEVEL SECURITY;

-- Allow users to check if they are admin
CREATE POLICY "Users can check their own admin status"
ON public.admin
FOR SELECT
USING (user_id = auth.uid());

-- Only service role can insert/update/delete admin users
CREATE POLICY "Service role can manage admins"
ON public.admin
FOR ALL
USING (auth.role() = 'service_role');