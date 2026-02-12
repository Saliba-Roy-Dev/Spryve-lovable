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

async function decryptSecret(encryptedBase64: string): Promise<string> {
  if (!encryptedBase64) return "";
  try {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const keyData = encoder.encode(ENCRYPTION_KEY.substring(0, 32));
    const key = await crypto.subtle.importKey("raw", keyData, { name: "AES-GCM" }, false, ["decrypt"]);
    const combined = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0));
    const iv = combined.slice(0, 12);
    const encrypted = combined.slice(12);
    const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, encrypted);
    return decoder.decode(decrypted);
  } catch (error) {
    console.error("Failed to decrypt secret:", error);
    return "";
  }
}

async function loadPurplConfig() {
  const supabaseClient = createClient(SUPABASE_URL, SERVICE_KEY);
  const { data, error } = await supabaseClient
    .from("payment_integration_settings")
    .select("config")
    .eq("provider", "purpl")
    .single();
  if (error || !data) throw new Error("Purpl configuration not found");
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
    clientSecret,
  };
}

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
  if (!res.ok || !data?.access_token) throw new Error("Failed to get Purpl token");
  return data.access_token;
}

function addMonths(d: Date, m: number) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + m);
  return x;
}

const SUCCESS_STATUSES = ["completed", "paid", "succeeded"];

function isSuccessStatus(status: string): boolean {
  return SUCCESS_STATUSES.includes(status.toLowerCase());
}

function isPurplPaid(status: string): boolean {
  const s = (status || "").toLowerCase();
  return s.includes("paid") || s.includes("success") || s.includes("complete") || s === "approved";
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const baseUrl = Deno.env.get("PUBLIC_APP_BASE_URL") || "https://spryve.net";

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
      .select('id, user_id, provider_payment_id, reference, status, metadata, plan_id, amount, currency, purpl_order_id')
      .eq('id', paymentId)
      .single();

    if (paymentError || !payment) {
      console.error("Payment not found:", paymentId, paymentError);
      return Response.redirect(`${baseUrl}/payment/failed?paymentId=${paymentId}&error=not_found`, 302);
    }

    // If already completed, redirect to success page immediately
    if (isSuccessStatus(payment.status)) {
      console.log("Payment already completed, redirecting to success");
      return Response.redirect(`${baseUrl}/payment/success?paymentId=${payment.id}`, 302);
    }

    if (!payment.provider_payment_id && !payment.reference) {
      console.error("No Purpl order ID or merchant reference found");
      return Response.redirect(`${baseUrl}/payment/failed?paymentId=${payment.id}&error=no_reference`, 302);
    }

    // Verify payment with Purpl API — with retry for race conditions
    console.log("Verifying payment with Purpl. Order ID:", payment.provider_payment_id, "Merchant ref:", payment.reference);
    
    const config = await loadPurplConfig();
    const token = await getPurplToken(config);
    
    let orderUrl: string;
    if (payment.provider_payment_id) {
      orderUrl = new URL(`${config.ordersEndpoint}${payment.provider_payment_id}/`, config.apiBaseUrl).toString();
    } else {
      orderUrl = new URL(`${config.ordersEndpoint}?merchant_reference=${payment.reference}`, config.apiBaseUrl).toString();
    }

    // Poll Purpl up to 3 times with delays for race conditions
    let orderData: any = null;
    let purplStatus = "";
    const MAX_RETRIES = 3;
    const RETRY_DELAY_MS = 3000;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      console.log(`Purpl verification attempt ${attempt}/${MAX_RETRIES}`);
      
      const orderRes = await fetch(orderUrl, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!orderRes.ok) {
        console.error(`Purpl API returned ${orderRes.status} on attempt ${attempt}`);
        if (attempt < MAX_RETRIES) {
          await sleep(RETRY_DELAY_MS);
          continue;
        }
        // After all retries, redirect to processing page (not failed)
        return Response.redirect(`${baseUrl}/payment/failed?paymentId=${payment.id}&status=purpl_unreachable`, 302);
      }

      orderData = await orderRes.json();
      if (Array.isArray(orderData) && orderData.length > 0) {
        orderData = orderData[0];
      }

      purplStatus = (orderData?.status || orderData?.payment_status || "").toLowerCase();
      console.log(`Attempt ${attempt}: Purpl status = "${purplStatus}"`);

      if (isPurplPaid(purplStatus)) {
        break; // Success! Continue to activation
      }

      // If explicitly failed/cancelled, don't retry
      if (purplStatus.includes("fail") || purplStatus.includes("cancel") || purplStatus.includes("reject")) {
        console.log("Payment explicitly failed/cancelled by Purpl");
        return Response.redirect(`${baseUrl}/payment/failed?paymentId=${payment.id}&status=${purplStatus}`, 302);
      }

      // Still pending — wait and retry
      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_DELAY_MS);
      }
    }

    if (!isPurplPaid(purplStatus)) {
      console.log("Payment still not confirmed after retries. Status:", purplStatus);
      // Redirect to failed with pending status — the PaymentFailed page will poll
      return Response.redirect(`${baseUrl}/payment/failed?paymentId=${payment.id}&status=processing`, 302);
    }

    // ===== Payment confirmed as PAID — activate user =====
    console.log("Payment verified as paid, updating database for user:", payment.user_id);

    const { data: planData } = await supabaseClient
      .from('plans')
      .select('slug, name')
      .eq('id', payment.plan_id)
      .single();

    const planKey = planData?.slug || (payment.metadata as any)?.plan_key || 'monthly';
    const months = planKey === "yearly" ? 12 : planKey === "quarterly" ? 3 : 1;
    const premiumUntil = addMonths(new Date(), months).toISOString();
    const periodStart = new Date().toISOString();

    console.log("Plan details:", { planKey, months, premiumUntil });

    // Update payment status
    const { error: paymentUpdateError } = await supabaseClient
      .from('payments')
      .update({ status: 'paid', paid_at: new Date().toISOString(), raw: orderData })
      .eq('id', payment.id);

    if (paymentUpdateError) {
      console.error("CRITICAL: Failed to update payment status:", paymentUpdateError);
    } else {
      console.log("✓ Payment status updated to 'paid'");
    }

    // Update user profile
    const { error: profileError } = await supabaseClient
      .from('profiles')
      .update({ is_premium: true, premium_until: premiumUntil })
      .eq('id', payment.user_id);

    if (profileError) {
      console.error("CRITICAL: Failed to update profile:", profileError);
      return Response.redirect(`${baseUrl}/payment/failed?paymentId=${payment.id}&error=profile_update`, 302);
    }
    console.log("✓ Profile updated: is_premium=true, premium_until=", premiumUntil);

    // Deactivate old subscriptions
    await supabaseClient
      .from('subscriptions')
      .update({ status: 'cancelled' })
      .eq('user_id', payment.user_id)
      .neq('status', 'cancelled');

    // Create new active subscription
    const intervalMap: Record<string, string> = { monthly: 'month', quarterly: 'quarter', yearly: 'year' };

    const { data: newSub, error: subError } = await supabaseClient
      .from('subscriptions')
      .insert({
        user_id: payment.user_id,
        plan_id: payment.plan_id,
        plan_name: planData?.name || planKey,
        interval: intervalMap[planKey] || 'month',
        amount: payment.amount || (payment.metadata as any)?.amount || 0,
        status: 'active',
        payment_method: 'purpl',
        payment_reference: payment.reference,
        next_billing_at: premiumUntil,
        processor_txn_id: orderData.id
      })
      .select()
      .single();

    if (subError) {
      console.error("CRITICAL: Failed to create subscription:", subError);
    } else {
      console.log("✓ New active subscription created:", newSub.id);
    }

    // Idempotent receipt creation
    try {
      const { data: existingReceipt } = await supabaseClient
        .from('receipts')
        .select('id')
        .eq('payment_id', payment.id)
        .maybeSingle();

      if (existingReceipt) {
        console.log("✓ Receipt already exists for payment:", payment.id);
      } else {
        const { data: profile } = await supabaseClient
          .from('profiles')
          .select('email, full_name')
          .eq('id', payment.user_id)
          .single();

        const { error: receiptError } = await supabaseClient
          .from('receipts')
          .insert({
            user_id: payment.user_id,
            payment_id: payment.id,
            provider: 'purpl',
            provider_txn_id: orderData.id || payment.provider_payment_id || payment.reference,
            plan_name: planData?.name || planKey,
            interval: intervalMap[planKey] || 'month',
            amount_cents: payment.amount || (payment.metadata as any)?.amount || 0,
            currency: payment.currency || 'USD',
            paid_at: new Date().toISOString(),
            period_start: periodStart,
            period_end: premiumUntil,
            extra: {
              order_id: orderData.id,
              merchant_reference: payment.reference,
              billing_name: profile?.full_name || null,
              billing_email: profile?.email || null,
            }
          });

        if (receiptError) {
          console.error("Failed to create receipt:", receiptError);
        } else {
          console.log("✓ Receipt created for payment:", payment.id);
        }
      }
    } catch (receiptErr) {
      console.error("Receipt creation error (non-fatal):", receiptErr);
    }

    console.log("=== USER UPGRADED TO PREMIUM SUCCESSFULLY ===");

    // Send confirmation email (non-blocking)
    try {
      const { data: profile } = await supabaseClient
        .from('profiles')
        .select('email, full_name')
        .eq('id', payment.user_id)
        .single();

      if (profile?.email) {
        const planNames: Record<string, string> = {
          monthly: "Monthly Premium",
          quarterly: "Quarterly Premium",
          yearly: "Annual Premium"
        };

        await supabaseClient.functions.invoke('send-subscription-email', {
          body: {
            type: "payment-confirmation",
            email: profile.email,
            userName: profile.full_name || profile.email,
            planName: planNames[planKey] || "Premium",
            amount: (payment.amount || (payment.metadata as any)?.amount || 0) / 100,
            currency: payment.currency || 'USD',
            expiryDate: premiumUntil,
          },
        });
        console.log("✓ Confirmation email sent");
      }
    } catch (emailError) {
      console.error("Failed to send email (non-fatal):", emailError);
    }

    // Redirect to success page
    console.log("Redirecting to success page");
    return Response.redirect(`${baseUrl}/payment/success?paymentId=${payment.id}`, 302);

  } catch (e) {
    console.error("Confirmation error:", e);
    const url = new URL(req.url);
    const paymentId = url.searchParams.get('paymentId');
    return Response.redirect(`${baseUrl}/payment/failed?paymentId=${paymentId || ''}&error=exception`, 302);
  }
});
