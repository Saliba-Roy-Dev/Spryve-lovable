import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { planId } = await req.json();
    
    if (!planId) {
      return new Response(
        JSON.stringify({ success: false, error: "Plan ID is required" }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase clients
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get authenticated user
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.error("Authentication error:", authError);
      return new Response(
        JSON.stringify({ success: false, error: "UNAUTHENTICATED" }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch plan details
    const { data: plan, error: planError } = await supabase
      .from('plans')
      .select('*')
      .eq('id', planId)
      .eq('is_active', true)
      .single();

    if (planError || !plan) {
      console.error("Plan fetch error:", planError);
      return new Response(
        JSON.stringify({ success: false, error: "PLAN_NOT_FOUND" }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create pending payment record
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .insert({
        user_id: user.id,
        plan_id: plan.id,
        amount: plan.amount_minor,
        currency: plan.currency,
        status: 'pending',
        method: 'purpl',
        provider: 'purpl',
        reference: `${plan.slug}-${Date.now()}`
      })
      .select()
      .single();

    if (paymentError || !payment) {
      console.error("Payment creation error:", paymentError);
      return new Response(
        JSON.stringify({ success: false, error: "PAYMENT_CREATION_FAILED", details: paymentError?.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log("Payment record created:", payment.id);

    // Load Purpl config from database
    const { data: configData, error: configError } = await supabase
      .from("payment_integration_settings")
      .select("config")
      .eq("provider", "purpl")
      .single();

    if (configError || !configData) {
      console.error("Purpl config error:", configError);
      return new Response(
        JSON.stringify({ success: false, error: "PURPL_CONFIG_NOT_FOUND" }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const config = configData.config as any;
    const purplBaseUrl = config.api_base_url || "https://api.purplme.com";
    const clientId = config.client_id;
    const encryptionKey = Deno.env.get("PAYMENT_ENCRYPTION_KEY") || supabaseServiceKey;
    const clientSecret = config.client_secret_encrypted ? 
      await decryptSecret(config.client_secret_encrypted, encryptionKey) : "";

    // Get Purpl token
    console.log("Fetching Purpl token...");
    const tokenUrl = new URL(config.token_endpoint || "/tokens/", purplBaseUrl).toString();
    const tokenRes = await fetch(tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret
      })
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) {
      console.error("Token fetch error:", tokenData);
      return new Response(
        JSON.stringify({ success: false, error: "TOKEN_FETCH_FAILED", details: tokenData }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const accessToken = tokenData.access_token;
    console.log("Token obtained successfully");

    // Map plan to Purpl variation
    const planVariations: Record<string, number> = {
      'monthly': 859,
      'quarterly': 857,
      'yearly': 858
    };

    const variationId = planVariations[plan.slug];
    if (!variationId) {
      console.error("Unknown plan slug:", plan.slug);
      return new Response(
        JSON.stringify({ success: false, error: "UNKNOWN_PLAN" }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Purpl order with merchant_reference
    const baseUrl = Deno.env.get("PUBLIC_APP_BASE_URL") || "https://spryve.net";
    const orderUrl = new URL(config.create_order_endpoint || "/orders/", purplBaseUrl).toString();
    
    console.log("Creating Purpl order with merchant_reference:", payment.reference);
    const orderRes = await fetch(orderUrl, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        customer: {
          name: user.user_metadata?.full_name || user.email || "Customer",
          email: user.email,
          phone_number: user.user_metadata?.phone || undefined
        },
        merchant_reference: payment.reference,
        lines: [
          {
            item: { type: "product-variation", id: variationId },
            unit_price: { currency: plan.currency, value: (plan.amount_minor / 100).toFixed(2) },
            quantity: 1
          }
        ],
        amount: {
          currency: plan.currency,
          value: (plan.amount_minor / 100).toFixed(2)
        }
      })
    });

    const orderData = await orderRes.json();
    if (!orderRes.ok) {
      console.error("Order creation error:", orderData);
      
      // Update payment status to failed
      await supabase
        .from('payments')
        .update({ status: 'failed', raw: orderData })
        .eq('id', payment.id);

      return new Response(
        JSON.stringify({ success: false, error: "ORDER_CREATION_FAILED", details: orderData }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log("Order created successfully:", orderData.id);

    // Update payment with Purpl order ID
    await supabase
      .from('payments')
      .update({ 
        purpl_order_id: orderData.id,
        provider_payment_id: orderData.id,
        provider_session_id: orderData.id,
        raw: orderData,
        metadata: {
          plan_key: plan.slug,
          plan_name: plan.name,
          amount: plan.amount_minor
        }
      })
      .eq('id', payment.id);

    // Create payment link for webhook tracking
    await supabase
      .from('payment_links')
      .insert({
        order_id: orderData.id,
        user_id: user.id,
        plan_key: plan.slug
      });

    // Build custom checkout URL with our returnUrl
    const returnUrl = `${supabaseUrl}/functions/v1/purpl-confirm?paymentId=${payment.id}`;
    const checkoutBaseUrl = config.test_mode 
      ? "https://purpl-direct-checkout-test.vercel.app"
      : "https://checkout.purplme.com";
    
    const checkoutUrl = `${checkoutBaseUrl}/?orderId=${orderData.id}&showSuccessPage=false&returnUrl=${encodeURIComponent(returnUrl)}&method=card`;

    console.log("Built checkout URL:", checkoutUrl);

    return new Response(
      JSON.stringify({ 
        success: true, 
        orderId: orderData.id,
        paymentId: payment.id,
        checkoutUrl: checkoutUrl
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error("Unexpected error in purpl-create-order:", error);
    return new Response(
      JSON.stringify({ success: false, error: "INTERNAL_ERROR", details: String(error) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function decryptSecret(encryptedBase64: string, key: string): Promise<string> {
  try {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    
    // Use proper key derivation: hash the key material to get exactly 32 bytes
    const keyMaterial = encoder.encode(key);
    const hashBuffer = await crypto.subtle.digest("SHA-256", keyMaterial);
    
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      hashBuffer,
      { name: "AES-GCM" },
      false,
      ["decrypt"]
    );
    
    const combined = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0));
    const iv = combined.slice(0, 12);
    const encrypted = combined.slice(12);
    
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      cryptoKey,
      encrypted
    );
    
    return decoder.decode(decrypted);
  } catch (error) {
    console.error("Decryption failed — check PAYMENT_ENCRYPTION_KEY configuration");
    throw new Error("Secret decryption failed");
  }
}
