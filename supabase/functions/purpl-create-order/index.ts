import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const VERSION = "3.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const json = (body: object, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

/* ── plan config (defaults, overridable from DB) ──────── */

interface PlanConfig {
  variationId: number;
  price: string;
}

const DEFAULT_PLAN_MAP: Record<string, PlanConfig> = {
  monthly:   { variationId: 859, price: "7.50"  },
  quarterly: { variationId: 857, price: "22.50" },
  yearly:    { variationId: 858, price: "90.00" },
};

/** Fetch admin-configured variation IDs from payment_integration_settings */
async function getPlanMap(): Promise<Record<string, PlanConfig>> {
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) return { ...DEFAULT_PLAN_MAP };

    const sb = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data } = await sb
      .from("payment_integration_settings")
      .select("config")
      .eq("provider", "purpl")
      .single();

    if (!data?.config) return { ...DEFAULT_PLAN_MAP };

    const cfg = data.config as any;
    const map = { ...DEFAULT_PLAN_MAP };

    if (cfg.variation_id_monthly) map.monthly = { ...map.monthly, variationId: Number(cfg.variation_id_monthly) };
    if (cfg.variation_id_quarterly) map.quarterly = { ...map.quarterly, variationId: Number(cfg.variation_id_quarterly) };
    if (cfg.variation_id_yearly) map.yearly = { ...map.yearly, variationId: Number(cfg.variation_id_yearly) };

    console.log("[create-order] Loaded variation IDs from DB:", JSON.stringify({ monthly: map.monthly.variationId, quarterly: map.quarterly.variationId, yearly: map.yearly.variationId }));
    return map;
  } catch (err) {
    console.warn("[create-order] Failed to load DB settings, using defaults:", String(err));
    return { ...DEFAULT_PLAN_MAP };
  }
}

/* ── required env vars ──────────────────────────────────── */

const REQUIRED_ENV = [
  "PURPL_API_BASE_URL",
  "PURPL_CLIENT_ID",
  "PURPL_CLIENT_SECRET",
  "PURPL_CHECKOUT_BASE_URL",
  "SITE_URL",
];

function checkEnv(): { ok: boolean; missing: string[]; vals: Record<string, string> } {
  const missing: string[] = [];
  const vals: Record<string, string> = {};
  for (const key of REQUIRED_ENV) {
    const v = Deno.env.get(key);
    if (!v) missing.push(key);
    else vals[key] = v;
  }
  return { ok: missing.length === 0, missing, vals };
}

/* ── token cache ────────────────────────────────────────── */

let cachedToken: string | null = null;
let tokenExpiresAt = 0;

async function getAccessToken(baseUrl: string, clientId: string, clientSecret: string): Promise<string> {
  // Return cached token if still valid (with 60s buffer)
  if (cachedToken && Date.now() < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  const tokenUrl = `${baseUrl}/tokens/`;
  console.log("[create-order] Fetching fresh access token from:", tokenUrl);

  const tokenBody = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
  });

  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: tokenBody.toString(),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("[create-order] Token fetch failed:", res.status, errText.substring(0, 300));
    throw new Error(`Token fetch failed: ${res.status}`);
  }

  const data = await res.json();
  const token = data.access_token || data.access;
  if (!token) {
    console.error("[create-order] No access_token in response:", JSON.stringify(data).substring(0, 300));
    throw new Error("No access_token in token response");
  }

  cachedToken = token;
  // Default to 1 hour if no expires_in
  const expiresIn = (data.expires_in || 3600) * 1000;
  tokenExpiresAt = Date.now() + expiresIn;

  console.log("[create-order] ✓ Got fresh token, expires in", data.expires_in || 3600, "s");
  return token;
}

/* ── handler ────────────────────────────────────────────── */

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);

    // ── Ping mode ──────────────────────────────────────
    if (url.searchParams.get("ping") === "1") {
      const envStatus: Record<string, boolean> = {};
      for (const key of REQUIRED_ENV) {
        envStatus[key] = !!Deno.env.get(key);
      }
      return json({ version: VERSION, envVarsPresent: envStatus });
    }

    // ── 1. Validate env vars ───────────────────────────
    const env = checkEnv();
    if (!env.ok) {
      console.error("[create-order] Missing env vars:", env.missing);
      return json({ error: "missing_env", missing: env.missing }, 500);
    }

    const baseUrl = env.vals["PURPL_API_BASE_URL"].replace(/\/+$/, "");
    const clientId = env.vals["PURPL_CLIENT_ID"];
    const clientSecret = env.vals["PURPL_CLIENT_SECRET"];
    const checkoutBaseUrl = env.vals["PURPL_CHECKOUT_BASE_URL"];
    const siteUrl = env.vals["SITE_URL"];

    // ── 2. Parse & validate request body ───────────────
    let body: any;
    try {
      body = await req.json();
    } catch {
      return json({ error: "invalid_request", message: "Could not parse JSON body." }, 400);
    }

    const { plan_key, customer } = body;

    // ── 2b. Load plan map (DB overrides + defaults) ────
    const PLAN_MAP = await getPlanMap();

    if (!plan_key || !PLAN_MAP[plan_key]) {
      return json(
        {
          error: "invalid_request",
          message: `Invalid or missing plan_key. Must be one of: ${Object.keys(PLAN_MAP).join(", ")}`,
          received: { plan_key },
        },
        400,
      );
    }

    if (!customer || typeof customer.name !== "string" || !customer.name.trim()) {
      return json(
        { error: "invalid_request", message: "customer.name is required." },
        400,
      );
    }

    // ── 3. Resolve variation ID & price ────────────────
    const planCfg = PLAN_MAP[plan_key];
    const variationId = planCfg.variationId;
    const unitPrice = planCfg.price;

    // ── 4. Get fresh access token ──────────────────────
    let accessToken: string;
    try {
      accessToken = await getAccessToken(baseUrl, clientId, clientSecret);
    } catch (err) {
      return json({ error: "auth_error", message: String(err) }, 502);
    }

    // ── 5. Generate merchant_reference (UUID v4, 36 chars)
    const merchantReference = crypto.randomUUID();

    const orderUrl = `${baseUrl}/orders/`;
    console.log("[create-order] plan:", plan_key, "variation:", variationId, "ref:", merchantReference, "url:", orderUrl);

    // ── 6. Create Purpl order ──────────────────────────
    const orderPayload = {
      customer: {
        name: customer.name.trim(),
        email: customer.email || undefined,
        phone_number: customer.phone_number || undefined,
      },
      merchant_reference: merchantReference,
      lines: [
        {
          item: { type: "product-variation", id: variationId },
          unit_price: { currency: "USD", value: unitPrice },
          quantity: 1,
        },
      ],
      amount: { currency: "USD", value: unitPrice },
    };

    const orderRes = await fetch(orderUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderPayload),
    });

    // ── 7. Handle Purpl errors ─────────────────────────
    if (!orderRes.ok) {
      const errorBody = await orderRes.text();
      console.error("[create-order] Purpl error:", orderRes.status, errorBody.substring(0, 500));

      // If 401, invalidate cached token for next attempt
      if (orderRes.status === 401) {
        cachedToken = null;
        tokenExpiresAt = 0;
      }

      return json(
        { error: "purpl_error", status: orderRes.status, body: errorBody },
        502,
      );
    }

    const orderData = await orderRes.json();
    const orderId = orderData.uuid || orderData.id;

    if (!orderId) {
      console.error("[create-order] No orderId in response:", JSON.stringify(orderData).substring(0, 500));
      return json(
        { error: "purpl_error", message: "No order ID in Purpl response.", body: orderData },
        502,
      );
    }

    console.log("[create-order] ✓ order created:", orderId);

    // ── 8. Build checkout URL ──────────────────────────
    const returnUrl = `${siteUrl}/subscription/confirmation`;
    const checkoutUrl = `${checkoutBaseUrl.replace(/\/+$/, "")}/?orderId=${orderId}&showSuccessPage=true&returnUrl=${encodeURIComponent(returnUrl)}`;

    return json({
      orderId,
      merchant_reference: merchantReference,
      checkoutUrl,
    });
  } catch (error) {
    console.error("[create-order] Unhandled:", String(error));
    return json({ error: "internal_error", message: String(error) }, 500);
  }
});
