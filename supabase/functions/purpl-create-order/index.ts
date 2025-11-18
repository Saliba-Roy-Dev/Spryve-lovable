// Deno (Supabase Edge Function)
// Purpl PRODUCTION integration with discounted pricing
// Token cache, 401 retry, database-stored encrypted credentials

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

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

// ---------- Environment ----------
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ENCRYPTION_KEY = SUPABASE_SERVICE_ROLE_KEY;

// Decrypt encrypted secrets from database
async function decryptSecret(encryptedBase64: string): Promise<string> {
  if (!encryptedBase64) return "";
  
  try {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const keyData = encoder.encode(ENCRYPTION_KEY.substring(0, 32));
    
    const key = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "AES-GCM" },
      false,
      ["decrypt"]
    );
    
    const combined = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0));
    const iv = combined.slice(0, 12);
    const encrypted = combined.slice(12);
    
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      encrypted
    );
    
    return decoder.decode(decrypted);
  } catch (error) {
    console.error("Failed to decrypt secret:", error);
    return "";
  }
}

// Load Purpl configuration from database
async function loadPurplConfig() {
  const supabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  
  const { data, error } = await supabaseClient
    .from("payment_integration_settings")
    .select("config")
    .eq("provider", "purpl")
    .single();
  
  if (error || !data) {
    console.error("Failed to load Purpl config:", error);
    throw new Error("Purpl configuration not found");
  }
  
  const config = data.config as any;
  
  // Decrypt client secret if encrypted
  let clientSecret = "";
  if (config.client_secret_encrypted) {
    clientSecret = await decryptSecret(config.client_secret_encrypted);
  }
  
  return {
    apiBaseUrl: config.api_base_url || "https://api.purplme.com",
    tokenEndpoint: config.token_endpoint || "/tokens/",
    ordersEndpoint: config.create_order_endpoint || "/orders/",
    clientId: config.client_id || "Ignitia",
    clientSecret: clientSecret,
    testMode: config.test_mode ?? false,
  };
}

// ---------- Token Cache ----------
let tokenCache: { value: string; exp: number } | null = null;

async function fetchNewToken(config: any): Promise<string> {
  const url = new URL(config.tokenEndpoint, config.apiBaseUrl).toString();
  console.log("Fetching new Purpl token...");
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: config.clientId,
      client_secret: config.clientSecret,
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

async function getToken(config: any): Promise<string> {
  if (tokenCache && Date.now() < tokenCache.exp) {
    console.log("Using cached token");
    return tokenCache.value;
  }
  return fetchNewToken(config);
}

// Generic purplFetch with 401 retry
async function purplFetch(config: any, pathOrUrl: string, init: RequestInit = {}): Promise<Response> {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : new URL(pathOrUrl, config.apiBaseUrl).toString();

  const doFetch = async (tk: string) =>
    fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init.headers || {}), Authorization: `Bearer ${tk}` },
    });

  let tk = await getToken(config);
  let res = await doFetch(tk);
  if (res.status === 401) {
    console.log("Got 401, fetching new token and retrying...");
    tk = await fetchNewToken(config);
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

    // Load Purpl configuration from database
    const config = await loadPurplConfig();
    console.log("Config loaded:", { 
      apiBaseUrl: config.apiBaseUrl, 
      clientId: config.clientId,
      hasSecret: !!config.clientSecret 
    });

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

    const createRes = await purplFetch(config, config.ordersEndpoint, {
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

    // 2) Build PRODUCTION checkout URL with callback URLs
    const orderId = data.id;
    
    // Determine callback base URL from request origin
    const origin = req.headers.get('origin') || req.headers.get('referer')?.split('/').slice(0, 3).join('/') || 'https://ignitiaglobal.com';
    const callbackBaseUrl = `${origin}/payment-callback`;
    const successUrl = `${callbackBaseUrl}?status=success&ref=${orderId}`;
    const cancelUrl = `${callbackBaseUrl}?status=cancel&ref=${orderId}`;
    const returnUrl = origin; // Back to merchant home page
    
    console.log('Using callback origin:', origin);
    
    const checkoutUrl = `https://checkout.purplme.com/pay_card?orderId=${encodeURIComponent(orderId)}&method=card&successUrl=${encodeURIComponent(successUrl)}&cancelUrl=${encodeURIComponent(cancelUrl)}&returnUrl=${encodeURIComponent(returnUrl)}`;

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
