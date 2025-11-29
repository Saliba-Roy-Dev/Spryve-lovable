-- Make brief column nullable in signup_info table
alter table public.signup_info
  alter column brief drop not null;