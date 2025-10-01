-- Ensure the trigger exists and is correct
drop trigger if exists on_auth_user_created on auth.users;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Insert profile
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  
  -- Assign default user role
  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict do nothing;
  
  return new;
end;
$$;

-- Recreate the trigger
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Create profiles for any existing users who don't have one
insert into public.profiles (id, email, full_name)
select 
  au.id,
  au.email,
  coalesce(au.raw_user_meta_data ->> 'full_name', '')
from auth.users au
left join public.profiles p on p.id = au.id
where p.id is null
on conflict (id) do nothing;