import { supabase } from "@/integrations/supabase/client";

export interface PurplConfig {
  api_base_url: string;
  create_order_endpoint: string;
  token_endpoint: string;
  client_id: string;
  client_secret: string;
  webhook_secret: string;
  test_mode: boolean;
  variation_id_monthly: string;
  variation_id_quarterly: string;
  variation_id_yearly: string;
}

export const DEFAULT_PURPL_CONFIG: PurplConfig = {
  api_base_url: "https://api.purpl.example",
  create_order_endpoint: "/v1/orders/create",
  token_endpoint: "/oauth/token",
  client_id: "",
  client_secret: "",
  webhook_secret: "",
  test_mode: true,
  variation_id_monthly: "859",
  variation_id_quarterly: "857",
  variation_id_yearly: "858",
};

/**
 * Client-side: Fetch Purpl settings (admin only)
 */
/**
 * Client-side: Fetch only public Purpl settings (admin only)
 * WARNING: This function does NOT return sensitive credentials (client_secret, webhook_secret)
 * Those are stored encrypted and only accessible server-side via edge functions
 * The returned config will have empty strings for secret fields unless we add placeholders
 */
export async function getPurplSettings(): Promise<PurplConfig> {
  const { data, error } = await supabase.rpc("get_purpl_public_settings");

  if (error) {
    console.error("Settings fetch failed", error);
    return DEFAULT_PURPL_CONFIG;
  }

  if (!data) {
    return DEFAULT_PURPL_CONFIG;
  }

  // Cast to any to access encrypted fields from database
  const publicSettings = data as any;
  
  // Check if encrypted secrets exist and show placeholder
  const hasClientSecret = publicSettings.client_secret_encrypted ? true : false;
  const hasWebhookSecret = publicSettings.webhook_secret_encrypted ? true : false;
  
  return { 
    api_base_url: publicSettings.api_base_url || DEFAULT_PURPL_CONFIG.api_base_url,
    create_order_endpoint: publicSettings.create_order_endpoint || DEFAULT_PURPL_CONFIG.create_order_endpoint,
    token_endpoint: publicSettings.token_endpoint || DEFAULT_PURPL_CONFIG.token_endpoint,
    client_id: publicSettings.client_id || DEFAULT_PURPL_CONFIG.client_id,
    test_mode: publicSettings.test_mode ?? DEFAULT_PURPL_CONFIG.test_mode,
    variation_id_monthly: publicSettings.variation_id_monthly || DEFAULT_PURPL_CONFIG.variation_id_monthly,
    variation_id_quarterly: publicSettings.variation_id_quarterly || DEFAULT_PURPL_CONFIG.variation_id_quarterly,
    variation_id_yearly: publicSettings.variation_id_yearly || DEFAULT_PURPL_CONFIG.variation_id_yearly,
    // Show placeholder if secret exists, empty if not
    client_secret: hasClientSecret ? "••••••••••••••••" : "",
    webhook_secret: hasWebhookSecret ? "••••••••••••••••" : ""
  };
}

/**
 * Client-side: Update Purpl settings (admin only)
 * Secrets (client_secret, webhook_secret) are stored encrypted in the database
 * and used securely by edge functions.
 */
export async function updatePurplSettings(config: PurplConfig) {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) {
    throw new Error("Authentication required");
  }

  // Call secure edge function that encrypts and stores all settings
  const { data, error } = await supabase.functions.invoke("payment-settings", {
    body: config,
  });

  if (error) {
    console.error("Settings update failed");
    throw new Error(error.message || "Unable to update payment settings. Please try again or contact support.");
  }

  return data;
}
