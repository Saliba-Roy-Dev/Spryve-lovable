// Deno (Supabase Edge Function)
// Purpl PRODUCTION integration with discounted pricing
// Token cache, 401 retry, env-config

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type PlanKey = "monthly" | "quarterly" | "yearly";

// Production discounted product variations (Product ID: 71)
const PLANS: Record<PlanKey, { name: string; usd: number; months: number; variationId: number }> = {
  monthly:   { name: "Ignitia Premium Plan - 1 Month Discounted",  usd: 7.50,  months: 1,  variationId: 859 },
  quarterly: { name: "Ignitia Premium Plan - 3 Month Discounted",  usd: 22.50, months: 3,  variationId: 857 },
  yearly:    { name: "Ignitia Premium Plan - 1 Year Discounted",   usd: 90.00, months: 12, variationId: 858 },
};

// Full-price variations (for future use):
// monthly:   { variationId: 854, usd: 15.00 }   // 1 Month
// quarterly: { variationId: 855, usd: 40.00 }   // 3 Months
// yearly:    { variationId: 856, usd: 150.00 }  // 1 Year

function toMinor(usd: number) { return Math.round(usd * 100); }
function toAmountStr(usd: number) { return (toMinor(usd) / 100).toFixed(2); }

// ---------- PRODUCTION Environment ----------
const PURPL_API_BASE      = Deno.env.get("PURPL_API_BASE") ?? "https://api.purplme.com";
const PURPL_TOKEN_EP      = Deno.env.get("PURPL_TOKEN_ENDPOINT") ?? "/tokens/";
const PURPL_ORDERS_EP     = Deno.env.get("PURPL_ORDERS_ENDPOINT") ?? "/orders/";
const PURPL_CLIENT_ID     = Deno.env.get("PURPL_CLIENT_ID") ?? "Ignitia";
const PURPL_CLIENT_SECRET = Deno.env.get("PURPL_CLIENT_SECRET") ?? "";
const SITE_BASE_URL       = Deno.env.get("SITE_BASE_URL") ?? "https://ignitiaglobal.com";

// ---------- Token Cache ----------
let tokenCache: { value: string; exp: number } | null = null;

async function fetchNewToken(): Promise<string> {
  const url = new URL(PURPL_TOKEN_EP, PURPL_API_BASE).toString();
  console.log("Fetching new Purpl token...");
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: PURPL_CLIENT_ID,
      client_secret: PURPL_CLIENT_SECRET,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.access_token) {
    console.error("Purpl token error:", res.status, data);
    throw new Error(`Purpl token error ${res.status}: ${JSON.stringify(data)}`);
  }
  const ttl = Number(data.expires_in ?? 300);
  tokenCache = { value: data.access_token, exp: Date.now() + (ttl - 60) * 1000 };
  console.log("Token fetched, expires in:", ttl, "seconds");
  return tokenCache.value;
}

async function getToken(): Promise<string> {
  if (tokenCache && Date.now() < tokenCache.exp) {
    console.log("Using cached token");
    return tokenCache.value;
  }
  return fetchNewToken();
}

// Generic purplFetch with 401 retry
async function purplFetch(pathOrUrl: string, init: RequestInit = {}): Promise<Response> {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : new URL(pathOrUrl, PURPL_API_BASE).toString();

  const doFetch = async (tk: string) =>
    fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init.headers || {}), Authorization: `Bearer ${tk}` },
    });

  let tk = await getToken();
  let res = await doFetch(tk);
  if (res.status === 401) {
    console.log("Got 401, fetching new token and retrying...");
    tk = await fetchNewToken();
    res = await doFetch(tk);
  }
  return res;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("=== Purpl Create Order Request ===");
    console.log("Method:", req.method);
    
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { planKey, user } = await req.json().catch(() => ({})) as {
      planKey?: PlanKey;
      user?: { email?: string; name?: string; phone?: string };
    };

    console.log("Request payload:", { planKey, user });

    if (!planKey || !(planKey in PLANS)) {
      console.error("Invalid planKey:", planKey);
      return new Response(JSON.stringify({ error: "Invalid or missing planKey" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const plan = PLANS[planKey];
    const amountStr = toAmountStr(plan.usd);
    console.log("Plan details:", { plan, amountStr });

    // 1) Create order on Purpl (with required price fields)
    const orderPayload = {
      customer: {
        name:  user?.name  || user?.email || "Ignitia User",
        email: user?.email || undefined,
        phone_number: user?.phone || undefined,
      },
      lines: [
        {
          item: { 
            type: "product-variation",
            id: plan.variationId 
          },
          unit_price: { currency: "USD", value: amountStr },
          quantity: 1,
        },
      ],
      amount: { currency: "USD", value: amountStr },
      metadata: { plan_key: planKey, months: plan.months, source: "ignitia_production" },
    };

    console.log("Creating Purpl order:", JSON.stringify(orderPayload, null, 2));

    const createRes = await purplFetch(PURPL_ORDERS_EP, {
      method: "POST",
      body: JSON.stringify(orderPayload),
    });

    const data = await createRes.json().catch(() => ({}));
    console.log("Purpl response:", createRes.status, data);

    if (!createRes.ok || !data?.id) {
      console.error("Purpl order creation failed:", createRes.status, data);
      return new Response(JSON.stringify({ error: `Purpl order error ${createRes.status}`, details: data }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2) Build PRODUCTION checkout URL
    const orderId = data.id;
    const returnUrl = new URL("/payment-callback", SITE_BASE_URL).toString();
    const checkoutUrl = `https://checkout.purplme.com/pay_card?orderId=${encodeURIComponent(orderId)}&method=card`;

    console.log("Order created successfully:", { orderId, checkoutUrl });

    return new Response(JSON.stringify({ orderId, checkoutUrl }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Edge function error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message || "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
