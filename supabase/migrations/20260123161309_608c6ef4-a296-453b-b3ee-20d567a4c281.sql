-- Add roysaliba9@gmail.com as super_admin
INSERT INTO public.admin_users (user_id, role, created_by)
VALUES (
  '82cb3fa7-7eb9-4cb7-8d0d-39d23da89120',
  'super_admin',
  'cfef34ff-f8c9-4913-8d01-8c36d5b6b60f'
);

-- Add missing SELECT policy so users can check if they are an admin
CREATE POLICY "Authenticated users can check own admin status"
  ON public.admin_users
  FOR SELECT
  USING (user_id = (SELECT auth.uid()));