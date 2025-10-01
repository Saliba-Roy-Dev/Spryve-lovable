-- Fix infinite recursion in user_roles policies
-- Drop the problematic policies
drop policy if exists "Admins can view all roles" on public.user_roles;
drop policy if exists "Admins can manage all roles" on public.user_roles;

-- Recreate policies using the security definer function to avoid recursion
create policy "Admins can view all roles"
  on public.user_roles
  for select
  using (has_role(auth.uid(), 'admin'::app_role));

create policy "Admins can manage all roles"
  on public.user_roles
  for all
  using (has_role(auth.uid(), 'admin'::app_role));