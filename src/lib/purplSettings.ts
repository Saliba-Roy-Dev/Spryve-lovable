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
 * SECURITY: Secrets (client_secret, webhook_secret) are NOT sent to the database.
 * They must be configured via Supabase Dashboard -> Edge Functions -> Secrets
 * as environment variables: PURPL_CLIENT_SECRET, PURPL_WEBHOOK_SECRET
 */
export async function updatePurplSettings(config: PurplConfig) {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) {
    throw new Error("Authentication required");
  }

  // Call secure edge function that only stores non-secret fields
  const { data, error } = await supabase.functions.invoke("payment-settings", {
    body: config,
  });

  if (error) {
    console.error("Settings update failed");
    throw new Error(error.message || "Unable to update payment settings. Please try again or contact support.");
  }

  // Show warning about secrets if they were provided
  if (config.client_secret || config.webhook_secret) {
    console.warn("Secrets should be configured via Supabase Dashboard -> Edge Functions -> Secrets");
  }

  return data;
}
