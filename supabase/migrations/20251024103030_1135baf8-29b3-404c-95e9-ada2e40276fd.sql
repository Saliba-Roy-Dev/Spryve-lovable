-- Add profile_completed column to signup_info table
ALTER TABLE public.signup_info 
ADD COLUMN profile_completed boolean NOT NULL DEFAULT false;

-- Make phone, industry, startup_name, and brief fields NOT NULL
ALTER TABLE public.signup_info 
ALTER COLUMN phone SET NOT NULL,
ALTER COLUMN phone SET DEFAULT '',
ALTER COLUMN industry SET NOT NULL,
ALTER COLUMN industry SET DEFAULT '',
ALTER COLUMN startup_name SET NOT NULL,
ALTER COLUMN startup_name SET DEFAULT '';