import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Token cache with expiry
let tokenCache: { token: string; expiresAt: number } | null = null;

async function getPurplSettings(supabase: any) {
  const { data: settingsData, error: settingsError } = await supabase
    .from("payment_integration_settings")
    .select("config")
    .eq("provider", "purpl")
    .maybeSingle();

  if (settingsError) {
    console.error("Failed to fetch settings:", settingsError);
    throw new Error("Payment system not configured");
  }

  const config = settingsData?.config || {};
  return {
    api_base_url: config.api_base_url || Deno.env.get("PURPL_API_URL") || "https://api.test.purplme.com/",
    create_order_endpoint: config.create_order_endpoint || "/v1/orders/create",
    token_endpoint: config.token_endpoint || "/oauth/token",
    client_id: config.client_id || Deno.env.get("PURPL_CLIENT_ID") || "",
    client_secret: config.client_secret || Deno.env.get("PURPL_CLIENT_SECRET") || "",
    test_mode: config.test_mode !== false,
    webhook_secret: config.webhook_secret || Deno.env.get("PURPL_WEBHOOK_SECRET") || "",
  };
}

async function fetchNewToken(settings: any) {
  const tokenUrl = new URL(settings.token_endpoint, settings.api_base_url).toString();

  console.log("Fetching new access token from:", tokenUrl);
  console.log("Credentials check:", {
    has_client_id: !!settings.client_id,
    client_id_length: settings.client_id?.length || 0,
    has_client_secret: !!settings.client_secret,
    client_secret_length: settings.client_secret?.length || 0,
  });

  // Try Basic Auth (many OAuth2 providers prefer this over body credentials)
  const basicAuth = btoa(`${settings.client_id}:${settings.client_secret}`);
  
  const params = new URLSearchParams({
    grant_type: "client_credentials",
  });

  console.log("Using Basic Auth for token request");

  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      "Authorization": `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  const data = await response.json();

  if (!response.ok || !data.access_token) {
    console.error("Token fetch failed:", response.status, data);
    console.error("Response headers:", Object.fromEntries(response.headers.entries()));
    throw new Error(`Failed to obtain access token: ${response.status} - ${JSON.stringify(data)}`);
  }

  const expiresIn = Number(data.expires_in ?? 3600);
  // Refresh 60 seconds before expiry to avoid clock skew issues
  const expiresAt = Date.now() + (expiresIn - 60) * 1000;

  tokenCache = {
    token: data.access_token,
    expiresAt,
  };

  console.log("New token obtained, expires in:", expiresIn, "seconds");

  return tokenCache.token;
}

async function getAccessToken(settings: any) {
  // Return cached token if still valid
  if (tokenCache && Date.now() < tokenCache.expiresAt) {
    console.log("Using cached token");
    return tokenCache.token;
  }

  console.log("Token expired or not cached, fetching new token");
  return fetchNewToken(settings);
}

async function purplFetch(url: string, init: RequestInit, settings: any, retryOn401 = true): Promise<Response> {
  const token = await getAccessToken(settings);

  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });

  // Auto-refresh and retry once on 401
  if (response.status === 401 && retryOn401) {
    console.log("Got 401, refreshing token and retrying...");
    const newToken = await fetchNewToken(settings);

    return fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers || {}),
        Authorization: `Bearer ${newToken}`,
      },
    });
  }

  return response;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Missing authorization header");
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));

    if (authError || !user) {
      throw new Error("Unauthorized");
    }

    const { planId } = await req.json();

    if (!planId) {
      throw new Error("Missing planId");
    }

    console.log("Creating order for plan:", planId, "user:", user.id);

    // Fetch plan details
    const { data: plan, error: planError } = await supabase
      .from("plans")
      .select("*")
      .eq("id", planId)
      .eq("is_active", true)
      .single();

    if (planError || !plan) {
      throw new Error("Plan not found or inactive");
    }

    // Generate unique order reference
    const orderId = `ord_${crypto.randomUUID().split("-")[0]}_${Date.now()}`;

    // Create pending payment record
    const { data: payment, error: paymentError } = await supabase
      .from("payments")
      .insert({
        user_id: user.id,
        reference: orderId,
        method: "CARD",
        amount: plan.amount_minor / 100, // Convert to major units
        currency: plan.currency,
        status: "pending",
        metadata: {
          plan_id: planId,
          plan_slug: plan.slug,
          plan_name: plan.name,
          source: "purpl",
        },
      })
      .select()
      .single();

    if (paymentError) {
      console.error("Failed to create payment:", paymentError);
      throw new Error(`Failed to create payment: ${paymentError.message}`);
    }

    console.log("Payment record created:", payment.id);

    // Fetch Purpl settings
    const settings = await getPurplSettings(supabase);

    console.log("Using Purpl settings:", {
      api_base_url: settings.api_base_url,
      create_order_endpoint: settings.create_order_endpoint,
      token_endpoint: settings.token_endpoint,
      has_client_id: !!settings.client_id,
      has_client_secret: !!settings.client_secret,
      test_mode: settings.test_mode,
    });

    // Fetch the latest subscription for billing information
    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("billing_full_name, billing_email, billing_phone")
      .eq("user_id", user.id)
      .eq("plan_id", planId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (!subscription || !subscription.billing_email) {
      throw new Error("Billing information not found. Please complete the billing form.");
    }

    // Calculate amount in major units (dollars)
    const amountValue = (plan.amount_minor / 100).toFixed(2);

    // Prepare Purpl API request
    const createOrderUrl = new URL(settings.create_order_endpoint, settings.api_base_url).toString();

    const purplPayload = {
      customer: {
        name: subscription.billing_full_name || "",
        phone_number: subscription.billing_phone || "",
        email: subscription.billing_email || "",
      },
      lines: [
        {
          item: {
            type: "product-variation",
            id: plan.purpl_product_id || 12,
          },
          unit_price: {
            currency: plan.currency,
            value: amountValue,
          },
          quantity: 1,
        },
      ],
      amount: {
        currency: plan.currency,
        value: amountValue,
      },
    };
    console.log("Calling Purpl API:", createOrderUrl);
    console.log("Purpl payload:", JSON.stringify(purplPayload, null, 2));

    // Use token-managed fetch with auto-refresh
    const response = await purplFetch(
      createOrderUrl,
      {
        method: "POST",
        body: JSON.stringify(purplPayload),
      },
      settings,
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Purpl API error:", response.status, errorData);

      // Update payment status to failed
      await supabase
        .from("payments")
        .update({ status: "failed", metadata: { ...payment.metadata, error: errorData } })
        .eq("id", payment.id);

      throw new Error(`Purpl API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log("Purpl response:", data);

    const checkoutUrl = data.checkout_url || data.url;

    if (!checkoutUrl) {
      throw new Error("No checkout URL received from Purpl");
    }

    // Update payment with session ID
    if (data.session_id || data.id) {
      await supabase
        .from("payments")
        .update({
          provider_session_id: data.session_id || data.id,
          metadata: { ...payment.metadata, purpl_response: data },
        })
        .eq("id", payment.id);
    }

    console.log("Order created successfully, checkout URL:", checkoutUrl);

    return new Response(
      JSON.stringify({
        success: true,
        checkoutUrl,
        orderId,
        paymentId: payment.id,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Order creation error:", {
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });

    // Return generic error to client
    const status = error.message === "Unauthorized" ? 401 : 500;
    const message = error.message === "Unauthorized" ? "Authentication required" : "Order creation failed";

    return new Response(
      JSON.stringify({
        success: false,
        error: message,
      }),
      {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
