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
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { token, action, reason, feedback } = await req.json();

    if (!token || typeof token !== "string") {
      return new Response(
        JSON.stringify({ error: "Token is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate token format (basic sanity check)
    if (token.length < 10 || token.length > 200) {
      return new Response(
        JSON.stringify({ error: "Invalid token format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch the token from database using service role
    const { data: tokenData, error: tokenError } = await supabase
      .from("unsubscribe_tokens")
      .select("*")
      .eq("token", token)
      .maybeSingle();

    if (tokenError) {
      console.error("Error fetching token:", tokenError);
      return new Response(
        JSON.stringify({ error: "Error verifying token" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!tokenData) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired token", status: "invalid" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if token has expired
    const expiresAt = new Date(tokenData.expires_at);
    if (expiresAt < new Date()) {
      return new Response(
        JSON.stringify({ error: "Token has expired", status: "expired" }),
        { status: 410, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // If action is "verify", just return the email for display
    if (action === "verify") {
      return new Response(
        JSON.stringify({ 
          success: true, 
          status: "valid",
          email: tokenData.email 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // If action is "unsubscribe", process the unsubscription
    if (action === "unsubscribe") {
      if (!reason || typeof reason !== "string") {
        return new Response(
          JSON.stringify({ error: "Reason is required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Delete the subscription
      const { error: deleteError } = await supabase
        .from("newsletter_subscribers")
        .delete()
        .eq("email", tokenData.email);

      if (deleteError) {
        console.error("Error unsubscribing:", deleteError);
        return new Response(
          JSON.stringify({ error: "Failed to unsubscribe" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Insert unsubscribe record for analytics
      const { error: analyticsError } = await supabase
        .from("newsletter_unsubscribes")
        .insert({
          email: tokenData.email,
          user_id: null,
          reason: reason,
          feedback: feedback || null,
        });

      if (analyticsError) {
        console.error("Error recording analytics:", analyticsError);
        // Don't fail the request for analytics errors
      }

      // Delete the used token
      await supabase
        .from("unsubscribe_tokens")
        .delete()
        .eq("token", token);

      return new Response(
        JSON.stringify({ 
          success: true, 
          status: "unsubscribed",
          email: tokenData.email 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid action. Use 'verify' or 'unsubscribe'" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in verify-unsubscribe-token:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
