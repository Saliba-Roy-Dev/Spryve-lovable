import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Use dedicated encryption key, fallback to service role key for backward compatibility
const ENCRYPTION_KEY = Deno.env.get("PAYMENT_ENCRYPTION_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

async function encryptSecret(plaintext: string): Promise<string> {
  if (!plaintext) return "";
  
  const encoder = new TextEncoder();
  const data = encoder.encode(plaintext);
  
  // Use SHA-256 to derive exactly 32 bytes from key material
  const keyMaterial = encoder.encode(ENCRYPTION_KEY);
  const hashBuffer = await crypto.subtle.digest("SHA-256", keyMaterial);
  
  const key = await crypto.subtle.importKey(
    "raw",
    hashBuffer,
    { name: "AES-GCM" },
    false,
    ["encrypt"]
  );
  
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    data
  );
  
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);
  
  return btoa(String.fromCharCode(...combined));
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Verify user is admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check admin status using centralized is_admin RPC
    const { data: isAdmin, error: adminError } = await supabaseClient.rpc('is_admin', { user_id: user.id });

    if (adminError || !isAdmin) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { method, body } = req;

    // POST - Update payment settings including encrypted secrets
    if (method === "POST") {
      const settings = await req.json();

      console.log("Received settings update request");

      // Encrypt secrets if provided
      let encryptedClientSecret = "";
      let encryptedWebhookSecret = "";

      if (settings.client_secret) {
        encryptedClientSecret = await encryptSecret(settings.client_secret);
        console.log("Client secret encrypted");
      }

      if (settings.webhook_secret) {
        encryptedWebhookSecret = await encryptSecret(settings.webhook_secret);
        console.log("Webhook secret encrypted");
      }

      // Prepare config with encrypted secrets
      const configToStore: any = {
        api_base_url: settings.api_base_url,
        create_order_endpoint: settings.create_order_endpoint,
        token_endpoint: settings.token_endpoint,
        client_id: settings.client_id,
        test_mode: settings.test_mode,
        variation_id_monthly: settings.variation_id_monthly || "859",
        variation_id_quarterly: settings.variation_id_quarterly || "857",
        variation_id_yearly: settings.variation_id_yearly || "858",
      };

      // Only add encrypted secrets if they were provided
      if (encryptedClientSecret) {
        configToStore.client_secret_encrypted = encryptedClientSecret;
      }
      if (encryptedWebhookSecret) {
        configToStore.webhook_secret_encrypted = encryptedWebhookSecret;
      }

      // Store settings in database
      const { data, error } = await supabaseClient
        .from("payment_integration_settings")
        .upsert([{
          provider: "purpl",
          config: configToStore,
          updated_by: user.id,
        }], {
          onConflict: "provider"
        })
        .select()
        .single();

      if (error) {
        console.error("Failed to update payment settings:", error);
        return new Response(JSON.stringify({ error: "Failed to update settings" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      console.log("Settings updated successfully");

      return new Response(JSON.stringify({ 
        success: true, 
        data,
        message: "Payment settings updated successfully (secrets encrypted)" 
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in payment-settings function:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
