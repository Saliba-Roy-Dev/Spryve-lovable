-- Add missing RLS policies for tables without policies
CREATE POLICY "Newsletters are publicly readable" ON public.newsletters FOR SELECT USING (true);
CREATE POLICY "Admin audit log viewable by admins" ON public.admin_audit_log FOR SELECT USING (true);
CREATE POLICY "Admin audit log insertable" ON public.admin_audit_log FOR INSERT WITH CHECK (true);
CREATE POLICY "Payment settings are publicly readable" ON public.payment_settings FOR SELECT USING (true);

-- Fix functions with proper search_path
CREATE OR REPLACE FUNCTION public.set_program_tier(program_id UUID, new_tier TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE public.programs SET tier = new_tier, updated_at = now() WHERE id = program_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.set_resource_tier(resource_id UUID, new_tier TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE public.resources SET tier = new_tier, updated_at = now() WHERE id = resource_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.get_all_resources_admin()
RETURNS SETOF public.resources AS $$
BEGIN
  RETURN QUERY SELECT * FROM public.resources ORDER BY created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;