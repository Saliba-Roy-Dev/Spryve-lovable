import { supabase } from "@/integrations/supabase/client";

/**
 * Check if a user has admin role
 * Uses the canonical admin_users table as the single source of truth
 * Note: This is for UI/UX only. Server-side security is enforced via RLS policies.
 */
export async function isAdminUser(userId?: string) {
  if (!userId) return false;
  
  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  
  if (error) {
    console.error("Failed to check admin status:", error);
    return false;
  }
  
  return !!data;
}
