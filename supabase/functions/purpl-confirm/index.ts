// Purpl Payment Confirmation Handler
// Called when user returns from Purpl checkout
// Verifies payment status with Purpl API and updates subscription

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ENCRYPTION_KEY = SERVICE_KEY;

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

// Load Purpl configuration
async function loadPurplConfig() {
  const supabaseClient = createClient(SUPABASE_URL, SERVICE_KEY);
  
  const { data, error } = await supabaseClient
    .from("payment_integration_settings")
    .select("config")
    .eq("provider", "purpl")
    .single();
  
  if (error || !data) {
    throw new Error("Purpl configuration not found");
  }
  
  const config = data.config as any;
  
  let clientSecret = "";
  if (config.client_secret_encrypted) {
    clientSecret = await decryptSecret(config.client_secret_encrypted);
  }
  
  return {
    apiBaseUrl: config.api_base_url || "https://api.purplme.com",
    tokenEndpoint: config.token_endpoint || "/tokens/",
    ordersEndpoint: config.orders_endpoint || "/orders/",
    clientId: config.client_id || "Ignitia",
    clientSecret: clientSecret,
  };
}

// Get Purpl API token
async function getPurplToken(config: any): Promise<string> {
  const url = new URL(config.tokenEndpoint, config.apiBaseUrl).toString();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: config.clientId,
      client_secret: config.clientSecret,
    }),
  });
  
  const data = await res.json();
  if (!res.ok || !data?.access_token) {
    throw new Error("Failed to get Purpl token");
  }
  
  return data.access_token;
}

function addMonths(d: Date, m: number) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + m);
  return x;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("=== Purpl Confirm Payment ===");

    const url = new URL(req.url);
    const paymentId = url.searchParams.get('paymentId');

    if (!paymentId) {
      return new Response(JSON.stringify({ error: "Missing paymentId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseClient = createClient(SUPABASE_URL, SERVICE_KEY);

    // Get payment record
    const { data: payment, error: paymentError } = await supabaseClient
      .from('payments')
      .select('id, user_id, provider_payment_id, status, metadata')
      .eq('id', paymentId)
      .single();

    if (paymentError || !payment) {
      console.error("Payment not found:", paymentId, paymentError);
      return new Response(JSON.stringify({ error: "Payment not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // If already completed, return success
    if (payment.status === 'completed') {
      console.log("Payment already completed");
      return new Response(JSON.stringify({ 
        success: true, 
        already_processed: true,
        payment_id: payment.id,
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!payment.provider_payment_id) {
      console.error("No Purpl order ID found");
      return new Response(JSON.stringify({ error: "No Purpl order ID" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify payment with Purpl API
    console.log("Verifying payment with Purpl:", payment.provider_payment_id);
    
    const config = await loadPurplConfig();
    const token = await getPurplToken(config);
    
    const orderUrl = new URL(`${config.ordersEndpoint}/${payment.provider_payment_id}`, config.apiBaseUrl).toString();
    const orderRes = await fetch(orderUrl, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!orderRes.ok) {
      console.error("Failed to fetch order from Purpl:", orderRes.status);
      return new Response(JSON.stringify({ error: "Failed to verify payment" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const orderData = await orderRes.json();
    console.log("Purpl order data:", orderData);

    // Check if paid
    const status = (orderData?.status || "").toLowerCase();
    const isPaid = status.includes("paid") || status.includes("success") || status.includes("complete");

    if (!isPaid) {
      console.log("Payment not completed yet:", status);
      return new Response(JSON.stringify({ 
        success: false,
        status: status || 'pending',
        message: "Payment not completed",
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Payment successful - update database
    console.log("Payment verified as paid, updating database");

    const planKey = (payment.metadata as any)?.plan_key || 'monthly';
    const months = planKey === "yearly" ? 12 : planKey === "quarterly" ? 3 : 1;
    const premiumUntil = addMonths(new Date(), months).toISOString();

    // Update payment
    await supabaseClient
      .from('payments')
      .update({ 
        status: 'completed',
        paid_at: new Date().toISOString(),
      })
      .eq('id', payment.id);

    // Update user profile
    const { error: profileError } = await supabaseClient
      .from('profiles')
      .update({
        is_premium: true,
        premium_until: premiumUntil,
      })
      .eq('id', payment.user_id);

    if (profileError) {
      console.error("Failed to update profile:", profileError);
      throw new Error("Failed to update user profile");
    }

    console.log("User upgraded to premium successfully");

    // Send confirmation email
    try {
      const { data: profile } = await supabaseClient
        .from('profiles')
        .select('email, full_name')
        .eq('id', payment.user_id)
        .single();

      if (profile?.email) {
        const planNames = {
          monthly: "Monthly Premium",
          quarterly: "Quarterly Premium",
          yearly: "Annual Premium"
        };

        await supabaseClient.functions.invoke('send-subscription-email', {
          body: {
            type: "payment-confirmation",
            email: profile.email,
            userName: profile.full_name || profile.email,
            planName: planNames[planKey as keyof typeof planNames] || "Premium",
            amount: (payment.metadata as any)?.amount || 0,
            expiryDate: premiumUntil,
          },
        });
      }
    } catch (emailError) {
      console.error("Failed to send email (non-fatal):", emailError);
    }

    return new Response(JSON.stringify({ 
      success: true,
      payment_id: payment.id,
      premium_until: premiumUntil,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    console.error("Confirmation error:", e);
    return new Response(JSON.stringify({ 
      error: (e as Error).message || "Internal error" 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
