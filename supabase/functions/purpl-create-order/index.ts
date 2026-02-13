import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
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

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Step 1: Authenticate user
    console.log("[purpl-create-order] step 1: authenticating user");
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing Authorization header" }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.error("[purpl-create-order] auth error:", authError);
      return new Response(
        JSON.stringify({ success: false, error: "UNAUTHENTICATED" }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Step 2: Fetch plan
    console.log("[purpl-create-order] step 2: fetching plan", planId);
    const { data: plan, error: planError } = await supabase
      .from('plans')
      .select('*')
      .eq('id', planId)
      .eq('is_active', true)
      .single();

    if (planError || !plan) {
      console.error("[purpl-create-order] plan error:", planError);
      return new Response(
        JSON.stringify({ success: false, error: "PLAN_NOT_FOUND" }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Step 3: Create payment record — reference capped at 36 chars
    const rawRef = `${plan.slug}-${Date.now()}`;
    const reference = rawRef.length > 36 ? rawRef.substring(0, 36) : rawRef;
    console.log("[purpl-create-order] step 3: creating payment record, ref:", reference);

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
        reference,
      })
      .select()
      .single();

    if (paymentError || !payment) {
      console.error("[purpl-create-order] payment insert error:", paymentError);
      return new Response(
        JSON.stringify({ success: false, error: "PAYMENT_CREATION_FAILED", details: paymentError?.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Step 4: Load Purpl config
    console.log("[purpl-create-order] step 4: loading Purpl config");
    const { data: configData, error: configError } = await supabase
      .from("payment_integration_settings")
      .select("config")
      .eq("provider", "purpl")
      .single();

    if (configError || !configData) {
      console.error("[purpl-create-order] config error:", configError);
      return new Response(
        JSON.stringify({ success: false, error: "PURPL_CONFIG_NOT_FOUND", details: configError?.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const config = configData.config as any;
    const purplBaseUrl = config.api_base_url || Deno.env.get("PURPL_API_URL") || "https://api.purplme.com";
    // Prefer env var PURPL_CLIENT_ID over DB config for consistency
    const clientId = Deno.env.get("PURPL_CLIENT_ID") || config.client_id;

    if (!clientId) {
      console.error("[purpl-create-order] missing client_id in both env and config");
      return new Response(
        JSON.stringify({ success: false, error: "PURPL_CLIENT_ID_MISSING" }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log("[purpl-create-order] using client_id:", clientId, "base:", purplBaseUrl);

    // Try dedicated encryption key first, then fall back to service role key
    const dedicatedKey = Deno.env.get("PAYMENT_ENCRYPTION_KEY");
    let clientSecret = "";
    if (config.client_secret_encrypted) {
      const keysToTry = [
        ...(dedicatedKey ? [{ name: "PAYMENT_ENCRYPTION_KEY", key: dedicatedKey }] : []),
        { name: "SUPABASE_SERVICE_ROLE_KEY", key: supabaseServiceKey },
      ];
      let decrypted = false;
      for (const { name, key } of keysToTry) {
        try {
          clientSecret = await decryptSecret(config.client_secret_encrypted, key);
          console.log(`[purpl-create-order] decrypted client_secret using ${name}`);
          decrypted = true;
          break;
        } catch (_) {
          console.warn(`[purpl-create-order] decrypt with ${name} failed, trying next…`);
        }
      }
      if (!decrypted) {
        // Last resort: try raw env vars for direct secret
        const directSecret = Deno.env.get("PURPL_CLIENT_SECRET");
        if (directSecret) {
          console.log("[purpl-create-order] using PURPL_CLIENT_SECRET env var directly");
          clientSecret = directSecret;
        } else {
          console.error("[purpl-create-order] all decryption attempts failed and no PURPL_CLIENT_SECRET env var");
          return new Response(
            JSON.stringify({ success: false, error: "CLIENT_SECRET_DECRYPT_FAILED", details: "Re-save Purpl settings in admin panel or set PURPL_CLIENT_SECRET secret" }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }
    } else {
      // No encrypted secret stored — try direct env var
      const directSecret = Deno.env.get("PURPL_CLIENT_SECRET");
      if (directSecret) {
        console.log("[purpl-create-order] no encrypted secret in DB, using PURPL_CLIENT_SECRET env var");
        clientSecret = directSecret;
      } else {
        console.error("[purpl-create-order] no client secret available (neither encrypted nor env var)");
        return new Response(
          JSON.stringify({ success: false, error: "PURPL_CLIENT_SECRET_MISSING" }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Step 5: Get Purpl token
    const tokenUrl = new URL(config.token_endpoint || "/tokens/", purplBaseUrl).toString();
    console.log("[purpl-create-order] step 5: fetching Purpl token from", tokenUrl);
    const tokenRes = await fetch(tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });

    const tokenContentType = tokenRes.headers.get("content-type");
    if (!tokenContentType?.includes("application/json")) {
      const textBody = await tokenRes.text();
      console.error("[purpl-create-order] token endpoint returned non-JSON:", tokenRes.status, textBody.substring(0, 300));
      return new Response(
        JSON.stringify({ success: false, error: "TOKEN_FETCH_FAILED", details: `Non-JSON response (${tokenRes.status})` }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) {
      console.error("[purpl-create-order] token error:", tokenRes.status, tokenData);
      return new Response(
        JSON.stringify({ success: false, error: "TOKEN_FETCH_FAILED", status: tokenRes.status, details: tokenData }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const accessToken = tokenData.access_token;
    console.log("[purpl-create-order] token obtained");

    // Step 6: Map plan to variation
    const planVariations: Record<string, number> = {
      'monthly': 859,
      'quarterly': 857,
      'yearly': 858,
    };

    const variationId = planVariations[plan.slug];
    if (!variationId) {
      console.error("[purpl-create-order] unknown plan slug:", plan.slug);
      return new Response(
        JSON.stringify({ success: false, error: "UNKNOWN_PLAN", details: `No variation for slug: ${plan.slug}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Step 7: Create Purpl order
    const baseUrl = Deno.env.get("PUBLIC_APP_BASE_URL") || "https://spryve.net";
    const orderUrl = new URL(config.create_order_endpoint || "/orders/", purplBaseUrl).toString();

    console.log("[purpl-create-order] step 7: creating Purpl order, merchant_reference:", payment.reference);
    const orderRes = await fetch(orderUrl, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customer: {
          name: user.user_metadata?.full_name || user.email || "Customer",
          email: user.email,
          phone_number: user.user_metadata?.phone || undefined,
        },
        merchant_reference: payment.reference,
        lines: [
          {
            item: { type: "product-variation", id: variationId },
            unit_price: { currency: plan.currency, value: (plan.amount_minor / 100).toFixed(2) },
            quantity: 1,
          },
        ],
        amount: {
          currency: plan.currency,
          value: (plan.amount_minor / 100).toFixed(2),
        },
      }),
    });

    const orderContentType = orderRes.headers.get("content-type");
    if (!orderContentType?.includes("application/json")) {
      const textBody = await orderRes.text();
      console.error("[purpl-create-order] order endpoint returned non-JSON:", orderRes.status, textBody.substring(0, 300));
      try { await supabase.from('payments').update({ status: 'failed' }).eq('id', payment.id); } catch (_) {}
      return new Response(
        JSON.stringify({ success: false, error: "ORDER_CREATION_FAILED", details: `Non-JSON response (${orderRes.status})` }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const orderData = await orderRes.json();
    if (!orderRes.ok) {
      console.error("[purpl-create-order] order error:", orderRes.status, orderData);

      // Non-blocking: mark payment failed
      await supabase
        .from('payments')
        .update({ status: 'failed', raw: orderData })
        .eq('id', payment.id);

      return new Response(
        JSON.stringify({ success: false, error: "ORDER_CREATION_FAILED", details: orderData }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log("[purpl-create-order] order created:", orderData.id);

    // Step 8: Update payment record (non-blocking)
    try {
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
            amount: plan.amount_minor,
          },
        })
        .eq('id', payment.id);
    } catch (e) {
      console.warn("[purpl-create-order] non-critical: payment update failed:", e);
    }

    // Step 9: Create payment link (non-blocking)
    try {
      await supabase
        .from('payment_links')
        .insert({
          order_id: orderData.id,
          user_id: user.id,
          plan_key: plan.slug,
        });
    } catch (e) {
      console.warn("[purpl-create-order] non-critical: payment_links insert failed:", e);
    }

    // Step 10: Build checkout URL
    const returnUrl = `${supabaseUrl}/functions/v1/purpl-confirm?paymentId=${payment.id}`;
    const checkoutBaseUrl = config.test_mode
      ? "https://purpl-direct-checkout-test.vercel.app"
      : "https://checkout.purplme.com";

    const checkoutUrl = `${checkoutBaseUrl}/?orderId=${orderData.id}&showSuccessPage=false&returnUrl=${encodeURIComponent(returnUrl)}&method=card`;

    console.log("[purpl-create-order] success, checkout URL built");

    return new Response(
      JSON.stringify({
        success: true,
        orderId: orderData.id,
        paymentId: payment.id,
        checkoutUrl,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error("[purpl-create-order] unexpected error:", error);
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
