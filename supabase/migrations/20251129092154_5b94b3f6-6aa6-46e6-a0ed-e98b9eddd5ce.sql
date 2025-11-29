-- Make startup_name nullable and add country_other column to signup_info table
ALTER TABLE public.signup_info
  ALTER COLUMN startup_name DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS country_other text;