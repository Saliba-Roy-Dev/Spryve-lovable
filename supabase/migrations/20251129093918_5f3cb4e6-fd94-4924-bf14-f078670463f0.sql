-- Add industry_other column to signup_info table
alter table public.signup_info
  add column if not exists industry_other text;