-- Drop the old overloaded functions that include p_countries parameter
drop function if exists public.get_resources_for_current_user(p_industries text[], p_countries text[]);
drop function if exists public.get_all_resources_admin(p_industries text[], p_countries text[]);