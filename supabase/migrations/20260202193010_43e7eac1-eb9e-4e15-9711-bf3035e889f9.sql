-- Add server-side validation constraints to signup_info table
-- This prevents malicious data even if client-side validation is bypassed

-- Add CHECK constraint for age (14-120)
ALTER TABLE public.signup_info
ADD CONSTRAINT signup_info_age_valid 
CHECK (age >= 14 AND age <= 120);

-- Add length constraints on text fields
ALTER TABLE public.signup_info
ADD CONSTRAINT signup_info_full_name_length 
CHECK (char_length(full_name) >= 1 AND char_length(full_name) <= 255);

ALTER TABLE public.signup_info
ADD CONSTRAINT signup_info_email_length 
CHECK (char_length(email) >= 5 AND char_length(email) <= 255);

ALTER TABLE public.signup_info
ADD CONSTRAINT signup_info_phone_length 
CHECK (phone IS NULL OR char_length(phone) <= 50);

ALTER TABLE public.signup_info
ADD CONSTRAINT signup_info_country_length 
CHECK (char_length(country) >= 1 AND char_length(country) <= 100);

ALTER TABLE public.signup_info
ADD CONSTRAINT signup_info_industry_length 
CHECK (char_length(industry) <= 100);

ALTER TABLE public.signup_info
ADD CONSTRAINT signup_info_startup_name_length 
CHECK (startup_name IS NULL OR char_length(startup_name) <= 255);

ALTER TABLE public.signup_info
ADD CONSTRAINT signup_info_brief_length 
CHECK (brief IS NULL OR char_length(brief) <= 2000);

-- Add email format validation using a basic regex pattern
ALTER TABLE public.signup_info
ADD CONSTRAINT signup_info_email_format 
CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

-- Comment documenting the security purpose
COMMENT ON TABLE public.signup_info IS 
'User signup information. CHECK constraints enforce server-side validation for age limits, field lengths, and email format to prevent malicious data entry.';