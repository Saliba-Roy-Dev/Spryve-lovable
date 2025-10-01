import { supabase } from "@/integrations/supabase/client";

export async function isAdminUser(userId?: string) {
  if (!userId) return false;
  const { data, error } = await supabase
    .from("admin")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return false;
  return !!data;
}
