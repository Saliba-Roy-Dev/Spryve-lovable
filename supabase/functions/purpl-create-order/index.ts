import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const PLANS = {
  monthly: { cents: 1500, label: "Ignitia Premium Plan - 1 Month" },
  quarterly: { cents: 4000, label: "Ignitia Premium Plan - 3 Months" },
  yearly: { cents: 15000, label: "Ignitia Premium Plan - 1 Year" }
} as const;

// Token cache
let cachedToken: { access_token: string; expires_at: number } | null = null;

async function getAccessToken(): Promise<string> {
  const now = Date.now();
  
  // Return cached token if still valid (with 60s buffer)
  if (cachedToken && cachedToken.expires_at > now + 60000) {
    console.log('Using cached Purpl token');
    return cachedToken.access_token;
  }

  console.log('Fetching new Purpl token');
  const apiBase = Deno.env.get('PURPL_API_BASE') || 'https://api.test.purplme.com';
  const tokenEndpoint = Deno.env.get('PURPL_TOKEN_ENDPOINT') || '/tokens/';
  const clientId = Deno.env.get('PURPL_CLIENT_ID');
  const clientSecret = Deno.env.get('PURPL_CLIENT_SECRET');

  if (!clientId || !clientSecret) {
    throw new Error('PURPL_CLIENT_ID and PURPL_CLIENT_SECRET must be set');
  }

  const response = await fetch(`${apiBase}${tokenEndpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Token fetch failed:', response.status, errorText);
    throw new Error(`Failed to get access token: ${response.status}`);
  }

  const data = await response.json();
  const expiresIn = data.expires_in || 3600;
  
  cachedToken = {
    access_token: data.access_token,
    expires_at: now + (expiresIn * 1000)
  };

  return data.access_token;
}

async function createPurplOrder(
  token: string,
  planKey: keyof typeof PLANS,
  userId: string,
  successUrl?: string,
  cancelUrl?: string
): Promise<{ orderId: string; checkoutUrl: string }> {
  const apiBase = Deno.env.get('PURPL_API_BASE') || 'https://api.test.purplme.com';
  const ordersEndpoint = Deno.env.get('PURPL_ORDERS_ENDPOINT') || '/orders/';
  const checkoutHost = Deno.env.get('PURPL_CHECKOUT_HOST') || 'https://purpl-generic-checkout-test.vercel.app';
  const siteBase = Deno.env.get('SITE_BASE_URL') || 'https://your-site.com';

  const plan = PLANS[planKey];
  const amountStr = (plan.cents / 100).toFixed(2);
  
  const orderBody = {
    customer: {
      name: "Ignitia User",
      email: "user@ignitia.com"
    },
    lines: [
      {
        item: { type: "custom", id: null },
        name: plan.label,
        unit_price: { currency: "USD", value: amountStr },
        quantity: 1
      }
    ],
    amount: { currency: "USD", value: amountStr },
    metadata: {
      user_id: userId,
      plan_key: planKey,
      source: "ignitia"
    }
  };

  console.log('Creating Purpl order:', JSON.stringify(orderBody, null, 2));

  const response = await fetch(`${apiBase}${ordersEndpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(orderBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Order creation failed:', response.status, errorText);
    throw new Error(`Failed to create order: ${response.status} - ${errorText}`);
  }

  const orderData = await response.json();
  const orderId = orderData.id;

  console.log('Purpl order created:', orderId);

  const returnUrl = successUrl || `${siteBase}/payment-callback?orderId=${orderId}`;
  const cancelReturnUrl = cancelUrl || `${siteBase}/payment-callback?orderId=${orderId}&status=canceled`;
  
  const checkoutUrl = `${checkoutHost}?orderId=${orderId}&showSuccessPage=true&returnUrl=${encodeURIComponent(returnUrl)}&cancelUrl=${encodeURIComponent(cancelReturnUrl)}`;

  return { orderId, checkoutUrl };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get the authorization header
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify the user is authenticated
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(
      authHeader.replace('Bearer ', '')
    );
    
    if (authError || !user) {
      console.error('Auth error:', authError);
      return new Response(
        JSON.stringify({ error: 'Invalid authentication token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { planKey, successUrl, cancelUrl } = await req.json();

    if (!planKey || !PLANS[planKey as keyof typeof PLANS]) {
      return new Response(
        JSON.stringify({ error: 'Invalid plan key. Must be monthly, quarterly, or yearly.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let token = await getAccessToken();
    let orderId: string;
    let checkoutUrl: string;

    try {
      const result = await createPurplOrder(token, planKey, user.id, successUrl, cancelUrl);
      orderId = result.orderId;
      checkoutUrl = result.checkoutUrl;
    } catch (error: any) {
      // If 401, refresh token and retry once
      if (error.message.includes('401')) {
        console.log('Got 401, refreshing token and retrying...');
        cachedToken = null;
        token = await getAccessToken();
        const result = await createPurplOrder(token, planKey, user.id, successUrl, cancelUrl);
        orderId = result.orderId;
        checkoutUrl = result.checkoutUrl;
      } else {
        throw error;
      }
    }

    // Insert payment record
    const plan = PLANS[planKey as keyof typeof PLANS];
    const { error: dbError } = await supabaseClient
      .from('payments_purpl')
      .insert({
        order_id: orderId,
        user_id: user.id,
        plan_key: planKey,
        amount_cents: plan.cents,
        currency: 'USD',
        status: 'pending'
      });

    if (dbError) {
      console.error('Database insert error:', dbError);
      return new Response(
        JSON.stringify({ error: 'Failed to record payment' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Payment record created for order:', orderId);

    return new Response(
      JSON.stringify({ orderId, checkoutUrl }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error in purpl-create-order:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
