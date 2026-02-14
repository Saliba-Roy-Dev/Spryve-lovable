import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/* ─── helpers ──────────────────────────────────────────── */

function envOrThrow(name: string): string {
  const v = Deno.env.get(name);
  if (!v) throw new Error(`MISSING_ENV: ${name}`);
  return v;
}

function makeReference(slug: string): string {
  // UUID-v4 format (always 36 chars)
  return crypto.randomUUID();
}

/* ─── main handler ─────────────────────────────────────── */

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const json = (body: object, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  try {
    /* ── 1. Parse request ─────────────────────────────── */
    const { planId } = await req.json();
    if (!planId) return json({ success: false, error: "PLAN_ID_REQUIRED" }, 400);

    /* ── 2. Authenticate user ─────────────────────────── */
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json({ success: false, error: "MISSING_AUTH_HEADER" }, 401);

    const supabaseUrl = envOrThrow("SUPABASE_URL");
    const supabaseServiceKey = envOrThrow("SUPABASE_SERVICE_ROLE_KEY");
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return json({ success: false, error: "UNAUTHENTICATED" }, 401);
    }

    console.log("[create-order] user:", user.id);

    /* ── 3. Fetch plan ────────────────────────────────── */
    const { data: plan, error: planError } = await supabase
      .from('plans')
      .select('*')
      .eq('id', planId)
      .eq('is_active', true)
      .single();

    if (planError || !plan) {
      return json({ success: false, error: "PLAN_NOT_FOUND" }, 404);
    }

    /* ── 4. Create pending payment row ────────────────── */
    const reference = makeReference(plan.slug);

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
      console.error("[create-order] payment insert error:", paymentError);
      return json({ success: false, error: "PAYMENT_CREATION_FAILED", details: paymentError?.message }, 500);
    }

    console.log("[create-order] payment created:", payment.id, "ref:", reference);

    /* ── 5. Load Purpl credentials ────────────────────── */
    // Primary: environment variables (just updated by admin)
    // Secondary: DB config for non-sensitive settings only
    const clientId = Deno.env.get("PURPL_CLIENT_ID") || "";
    const clientSecret = Deno.env.get("PURPL_CLIENT_SECRET") || "";

    if (!clientId) return json({ success: false, error: "PURPL_CLIENT_ID_MISSING" }, 500);
    if (!clientSecret) return json({ success: false, error: "PURPL_CLIENT_SECRET_MISSING" }, 500);

    // Load non-sensitive config from DB (endpoints, test_mode, etc.)
    let purplBaseUrl = Deno.env.get("PURPL_API_URL") || "https://api.purplme.com";
    let tokenEndpoint = "/tokens/";
    let createOrderEndpoint = "/orders/";
    let testMode = false;

    try {
      const { data: cfgRow } = await supabase
        .from("payment_integration_settings")
        .select("config")
        .eq("provider", "purpl")
        .single();

      if (cfgRow?.config) {
        const cfg = cfgRow.config as any;
        purplBaseUrl = cfg.api_base_url || purplBaseUrl;
        tokenEndpoint = cfg.token_endpoint || tokenEndpoint;
        createOrderEndpoint = cfg.create_order_endpoint || createOrderEndpoint;
        testMode = cfg.test_mode ?? testMode;
      }
    } catch {
      console.warn("[create-order] DB config lookup failed, using env defaults");
    }

    console.log("[create-order] credentials ready, clientId:", clientId, "base:", purplBaseUrl);

    /* ── 6. Get Purpl access token ────────────────────── */
    const tokenUrl = new URL(tokenEndpoint, purplBaseUrl).toString();
    console.log("[create-order] fetching token from:", tokenUrl);

    const tokenParams = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    });

    const tokenRes = await fetch(tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: tokenParams.toString(),
    });

    const tokenBody = await tokenRes.text();
    let tokenData: any;
    try {
      tokenData = JSON.parse(tokenBody);
    } catch {
      console.error("[create-order] token: non-JSON response:", tokenRes.status, tokenBody.substring(0, 300));
      return json({ success: false, error: "TOKEN_FETCH_FAILED", details: `Non-JSON (${tokenRes.status})` }, 500);
    }

    if (!tokenRes.ok || !tokenData?.access_token) {
      console.error("[create-order] token error:", tokenRes.status, tokenData);
      return json({
        success: false,
        error: "TOKEN_FETCH_FAILED",
        status: tokenRes.status,
        details: tokenData,
      }, 500);
    }

    const accessToken = tokenData.access_token;
    console.log("[create-order] token obtained");

    /* ── 7. Map plan → Purpl variation ────────────────── */
    const planVariations: Record<string, number> = {
      monthly: 859,
      quarterly: 857,
      yearly: 858,
    };

    const variationId = planVariations[plan.slug];
    if (!variationId) {
      return json({ success: false, error: "UNKNOWN_PLAN", details: `No variation for: ${plan.slug}` }, 400);
    }

    /* ── 8. Create Purpl order ────────────────────────── */
    const orderUrl = new URL(createOrderEndpoint, purplBaseUrl).toString();
    const appBaseUrl = Deno.env.get("PUBLIC_APP_BASE_URL") || "https://spryve.net";
    const returnUrl = `${supabaseUrl}/functions/v1/purpl-confirm?paymentId=${payment.id}`;

    console.log("[create-order] creating order, variation:", variationId);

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
        merchant_reference: reference,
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

    // Handle non-JSON responses
    const orderContentType = orderRes.headers.get("content-type");
    if (!orderContentType?.includes("application/json")) {
      const textBody = await orderRes.text();
      console.error("[create-order] order: non-JSON:", orderRes.status, textBody.substring(0, 300));
      try { await supabase.from('payments').update({ status: 'failed' }).eq('id', payment.id); } catch {}
      return json({ success: false, error: "ORDER_CREATION_FAILED", details: `Non-JSON (${orderRes.status})` }, 500);
    }

    const orderData = await orderRes.json();

    if (!orderRes.ok) {
      console.error("[create-order] order error:", orderRes.status, orderData);
      try { await supabase.from('payments').update({ status: 'failed', raw: orderData }).eq('id', payment.id); } catch {}
      return json({ success: false, error: "ORDER_CREATION_FAILED", details: orderData }, 500);
    }

    console.log("[create-order] order created:", orderData.id);

    /* ── 9. Update payment with order ID (non-blocking) ── */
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
      console.warn("[create-order] non-critical: payment update failed:", e);
    }

    /* ── 10. Save payment link (non-blocking) ─────────── */
    try {
      await supabase.from('payment_links').insert({
        order_id: orderData.id,
        user_id: user.id,
        plan_key: plan.slug,
      });
    } catch (e) {
      console.warn("[create-order] non-critical: payment_links insert:", e);
    }

    /* ── 11. Build checkout URL ───────────────────────── */
    const checkoutBaseUrl = testMode
      ? "https://purpl-direct-checkout-test.vercel.app"
      : "https://checkout.purplme.com";

    const checkoutUrl = `${checkoutBaseUrl}/?orderId=${orderData.id}&showSuccessPage=true&returnUrl=${encodeURIComponent(returnUrl)}&method=card`;

    console.log("[create-order] ✓ success, checkoutUrl built");

    return json({
      success: true,
      orderId: orderData.id,
      paymentId: payment.id,
      checkoutUrl,
    });

  } catch (error) {
    console.error("[create-order] unexpected:", error);
    return json({ success: false, error: "INTERNAL_ERROR", details: String(error) }, 500);
  }
});
