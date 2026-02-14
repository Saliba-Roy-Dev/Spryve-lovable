import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const VERSION = "2.0.0";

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

/* ── plan config ────────────────────────────────────────── */

interface PlanConfig {
  variationEnvKey: string;
  price: string;
}

const PLAN_MAP: Record<string, PlanConfig> = {
  monthly:   { variationEnvKey: "PURPL_PRODUCT_VARIATION_ID_MONTHLY",   price: "7.50"  },
  quarterly: { variationEnvKey: "PURPL_PRODUCT_VARIATION_ID_QUARTERLY", price: "22.50" },
  yearly:    { variationEnvKey: "PURPL_PRODUCT_VARIATION_ID_YEARLY",    price: "90.00" },
};

/* ── required env vars ──────────────────────────────────── */

const REQUIRED_ENV = [
  "PURPL_API_BASE_URL",
  "PURPL_ACCESS_TOKEN",
  "PURPL_PRODUCT_VARIATION_ID_MONTHLY",
  "PURPL_PRODUCT_VARIATION_ID_QUARTERLY",
  "PURPL_PRODUCT_VARIATION_ID_YEARLY",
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

/* ── handler ────────────────────────────────────────────── */

serve(async (req) => {
  // CORS preflight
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

    const {
      PURPL_API_BASE_URL,
      PURPL_ACCESS_TOKEN,
      PURPL_CHECKOUT_BASE_URL,
      SITE_URL,
    } = env.vals;

    // ── 2. Parse & validate request body ───────────────
    let body: any;
    try {
      body = await req.json();
    } catch {
      return json({ error: "invalid_request", message: "Could not parse JSON body." }, 400);
    }

    const { plan_key, customer } = body;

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
    const variationId = env.vals[planCfg.variationEnvKey];
    const unitPrice = planCfg.price;

    // ── 4. Generate merchant_reference (UUID v4, 36 chars) ─
    const merchantReference = crypto.randomUUID();

    const baseUrl = PURPL_API_BASE_URL.replace(/\/+$/, ""); // strip trailing slash
    const orderUrl = `${baseUrl}/orders/`;
    console.log("[create-order] plan:", plan_key, "variation:", variationId, "ref:", merchantReference, "url:", orderUrl);

    const orderPayload = {
      customer: {
        name: customer.name.trim(),
        email: customer.email || undefined,
        phone_number: customer.phone_number || undefined,
      },
      merchant_reference: merchantReference,
      lines: [
        {
          item: { type: "product-variation", id: Number(variationId) },
          unit_price: { currency: "USD", value: unitPrice },
          quantity: 1,
        },
      ],
      amount: { currency: "USD", value: unitPrice },
    };

    const orderRes = await fetch(orderUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PURPL_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderPayload),
    });

    // ── 6. Handle Purpl errors ─────────────────────────
    if (!orderRes.ok) {
      const errorBody = await orderRes.text();
      console.error("[create-order] Purpl error:", orderRes.status, errorBody.substring(0, 500));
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

    // ── 7. Build checkout URL ──────────────────────────
    const returnUrl = `${SITE_URL}/subscription/confirmation`;
    const checkoutUrl = `${PURPL_CHECKOUT_BASE_URL}/?orderId=${orderId}&showSuccessPage=true&returnUrl=${encodeURIComponent(returnUrl)}`;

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
