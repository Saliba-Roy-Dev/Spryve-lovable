import { supabase } from "@/integrations/supabase/client";

export interface PurplConfig {
  api_base_url: string;
  checkout_session_endpoint: string;
  webhook_secret: string;
  public_success_path: string;
  public_cancel_path: string;
  test_mode: boolean;
}

export const DEFAULT_PURPL_CONFIG: PurplConfig = {
  api_base_url: "https://api.purpl.example",
  checkout_session_endpoint: "/v1/checkout/sessions",
  webhook_secret: "",
  public_success_path: "/payment-callback",
  public_cancel_path: "/payment-callback",
  test_mode: true,
};

/**
 * Client-side: Fetch Purpl settings (admin only)
 */
export async function getPurplSettings(): Promise<PurplConfig> {
  const { data, error } = await supabase
    .from("payment_integration_settings")
    .select("config")
    .eq("provider", "purpl")
    .maybeSingle();

  if (error) {
    console.error("Error fetching Purpl settings:", error);
    return DEFAULT_PURPL_CONFIG;
  }

  if (!data || !data.config) {
    return DEFAULT_PURPL_CONFIG;
  }

  const config = data.config as Record<string, any>;
  return { ...DEFAULT_PURPL_CONFIG, ...config } as PurplConfig;
}

/**
 * Client-side: Update Purpl settings (admin only)
 */
export async function updatePurplSettings(config: PurplConfig) {
  const { data: currentUser } = await supabase.auth.getUser();
  
  if (!currentUser.user) {
    throw new Error("Not authenticated");
  }

  console.log("Attempting to update Purpl settings for user:", currentUser.user.id);
  console.log("Config to save:", config);

  const { data, error } = await supabase
    .from("payment_integration_settings")
    .upsert([{
      provider: "purpl",
      config: config as any,
      updated_by: currentUser.user.id,
    }], {
      onConflict: "provider"
    })
    .select()
    .single();

  if (error) {
    console.error("Supabase error details:", error);
    throw new Error(`Failed to update settings: ${error.message} (Code: ${error.code})`);
  }

  console.log("Settings updated successfully:", data);
  return data;
}
