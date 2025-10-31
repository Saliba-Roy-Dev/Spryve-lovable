import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

    // Check admin status
    const { data: roleData } = await supabaseClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .single();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { method, body } = req;

    // POST - Update payment settings (non-secret fields only)
    if (method === "POST") {
      const settings = await req.json();

      // Extract only non-secret fields for database storage
      const publicSettings = {
        api_base_url: settings.api_base_url,
        create_order_endpoint: settings.create_order_endpoint,
        token_endpoint: settings.token_endpoint,
        client_id: settings.client_id,
        test_mode: settings.test_mode,
      };

      // Store public settings in database
      const { data, error } = await supabaseClient
        .from("payment_integration_settings")
        .upsert([{
          provider: "purpl",
          config: publicSettings,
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

      // NOTE: Secret fields (client_secret, webhook_secret) should be updated
      // separately via Supabase Dashboard -> Project Settings -> Edge Functions -> Secrets
      // using environment variables: PURPL_CLIENT_SECRET, PURPL_WEBHOOK_SECRET

      return new Response(JSON.stringify({ 
        success: true, 
        data,
        message: "Public settings updated. Update secrets via Supabase Dashboard -> Edge Functions -> Secrets" 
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
