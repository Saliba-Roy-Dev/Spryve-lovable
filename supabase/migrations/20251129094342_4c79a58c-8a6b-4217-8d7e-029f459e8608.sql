-- Drop the CHECK constraint on brief column
alter table public.signup_info
  drop constraint if exists signup_info_brief_check;