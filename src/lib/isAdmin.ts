import { supabase } from "@/integrations/supabase/client";

/**
 * Check if a user has admin role
 * Note: This is for UI/UX only. Server-side security is enforced via RLS policies.
 */
export async function isAdminUser(userId?: string) {
  if (!userId) return false;
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) return false;
  return !!data;
}
