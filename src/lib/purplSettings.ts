import { supabase } from "@/integrations/supabase/client";

export interface PurplConfig {
  api_base_url: string;
  create_order_endpoint: string;
  token_endpoint: string;
  client_id: string;
  client_secret: string;
  webhook_secret: string;
  test_mode: boolean;
}

export const DEFAULT_PURPL_CONFIG: PurplConfig = {
  api_base_url: "https://api.purpl.example",
  create_order_endpoint: "/v1/orders/create",
  token_endpoint: "/oauth/token",
  client_id: "",
  client_secret: "",
  webhook_secret: "",
  test_mode: true,
};

/**
 * Client-side: Fetch Purpl settings (admin only)
 */
/**
 * Client-side: Fetch only public Purpl settings (admin only)
 * WARNING: This function does NOT return sensitive credentials (client_secret, webhook_secret)
 * Those are only accessible server-side via edge functions
 * The returned config will have empty strings for secret fields
 */
export async function getPurplSettings(): Promise<PurplConfig> {
  const { data, error } = await supabase.rpc("get_purpl_public_settings");

  if (error) {
    console.error("Settings fetch failed");
    return DEFAULT_PURPL_CONFIG;
  }

  if (!data) {
    return DEFAULT_PURPL_CONFIG;
  }

  // Merge with defaults - RPC doesn't return secrets, so they stay as empty strings
  const publicSettings = data as Partial<PurplConfig>;
  return { 
    ...DEFAULT_PURPL_CONFIG, 
    ...publicSettings,
    // Explicitly set secret fields to empty (they're not returned from RPC)
    client_secret: "",
    webhook_secret: ""
  };
}

/**
 * Client-side: Update Purpl settings (admin only)
 * NOTE: This still writes all settings including secrets to the database
 * for admin configuration. The security improvement is that reading settings
 * client-side no longer exposes secrets - only the filtered public settings are returned.
 */
export async function updatePurplSettings(config: PurplConfig) {
  const { data: currentUser } = await supabase.auth.getUser();
  
  if (!currentUser.user) {
    throw new Error("Authentication required");
  }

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
    console.error("Settings update failed", {
      userId: currentUser.user.id,
      timestamp: new Date().toISOString()
    });
    throw new Error("Unable to update payment settings. Please try again or contact support.");
  }

  return data;
}
