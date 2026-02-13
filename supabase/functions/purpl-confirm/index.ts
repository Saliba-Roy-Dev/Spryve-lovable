// Purpl Payment Confirmation Handler
// Called when user returns from Purpl checkout → verifies with Purpl API → activates premium → redirects to app

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const APP_BASE = Deno.env.get("PUBLIC_APP_BASE_URL") || "https://spryve.net";

function addMonths(d: Date, m: number) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + m);
  return x;
}

const PLAN_MONTHS: Record<string, number> = { monthly: 1, quarterly: 3, yearly: 12 };
const INTERVAL_MAP: Record<string, string> = { monthly: 'month', quarterly: 'quarter', yearly: 'year' };

function isPaid(status: string): boolean {
  const s = (status || "").toLowerCase();
  return s.includes("paid") || s.includes("success") || s.includes("complete") || s === "approved";
}

function isFailed(status: string): boolean {
  const s = (status || "").toLowerCase();
  return s.includes("fail") || s.includes("cancel") || s.includes("reject");
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } });
  }

  try {
    const url = new URL(req.url);
    const paymentId = url.searchParams.get('paymentId');

    if (!paymentId) {
      return Response.redirect(`${APP_BASE}/payment/failed?error=missing_payment_id`, 302);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // 1. Get payment record
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .select('id, user_id, reference, status, plan_id, amount, currency, purpl_order_id, metadata')
      .eq('id', paymentId)
      .single();

    if (paymentError || !payment) {
      console.error("[confirm] payment not found:", paymentId);
      return Response.redirect(`${APP_BASE}/payment/failed?paymentId=${paymentId}&error=not_found`, 302);
    }

    // 2. Already completed? Redirect immediately
    if (payment.status === 'paid' || payment.status === 'succeeded' || payment.status === 'completed') {
      console.log("[confirm] already paid, redirecting to success");
      return Response.redirect(`${APP_BASE}/payment/success?paymentId=${payment.id}`, 302);
    }

    // 3. Get Purpl access token using env vars
    const clientId = Deno.env.get("PURPL_CLIENT_ID") || "";
    const clientSecret = Deno.env.get("PURPL_CLIENT_SECRET") || "";
    const purplBase = Deno.env.get("PURPL_API_URL") || "https://api.purplme.com";

    if (!clientId || !clientSecret) {
      console.error("[confirm] missing Purpl credentials");
      // Redirect to confirm page which will poll — webhook may still activate
      return Response.redirect(`${APP_BASE}/payment/confirm?paymentId=${payment.id}`, 302);
    }

    let accessToken = "";
    try {
      const tokenRes = await fetch(new URL("/tokens/", purplBase).toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grant_type: "client_credentials", client_id: clientId, client_secret: clientSecret }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData?.access_token) throw new Error("Token failed");
      accessToken = tokenData.access_token;
    } catch (e) {
      console.error("[confirm] token fetch failed:", e);
      // Fall through to polling page — webhook is source of truth
      return Response.redirect(`${APP_BASE}/payment/confirm?paymentId=${payment.id}`, 302);
    }

    // 4. Poll Purpl API for order status (up to 3 attempts)
    const orderId = payment.purpl_order_id || payment.reference;
    let purplStatus = "";
    let orderData: any = null;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const orderUrl = new URL(`/orders/${orderId}/`, purplBase).toString();
        const orderRes = await fetch(orderUrl, {
          headers: { "Authorization": `Bearer ${accessToken}`, "Content-Type": "application/json" },
        });

        if (orderRes.ok) {
          orderData = await orderRes.json();
          if (Array.isArray(orderData) && orderData.length > 0) orderData = orderData[0];
          purplStatus = (orderData?.status || orderData?.payment_status || "").toLowerCase();
          console.log(`[confirm] attempt ${attempt}: status="${purplStatus}"`);

          if (isPaid(purplStatus)) break;
          if (isFailed(purplStatus)) {
            return Response.redirect(`${APP_BASE}/payment/failed?paymentId=${payment.id}&status=${purplStatus}`, 302);
          }
        }
      } catch (e) {
        console.warn(`[confirm] attempt ${attempt} error:`, e);
      }

      if (attempt < 3) await sleep(3000);
    }

    // 5. Not confirmed yet → send to polling page
    if (!isPaid(purplStatus)) {
      console.log("[confirm] not confirmed after retries, sending to polling page");
      return Response.redirect(`${APP_BASE}/payment/confirm?paymentId=${payment.id}`, 302);
    }

    // 6. ===== PAYMENT CONFIRMED — ACTIVATE USER =====
    console.log("[confirm] ✓ payment confirmed, activating user:", payment.user_id);

    const { data: planData } = await supabase
      .from('plans')
      .select('slug, name')
      .eq('id', payment.plan_id)
      .single();

    const planKey = planData?.slug || (payment.metadata as any)?.plan_key || 'monthly';
    const months = PLAN_MONTHS[planKey] || 1;

    // Check for existing premium to extend
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_premium, premium_until')
      .eq('id', payment.user_id)
      .single();

    let premiumBase = new Date();
    if (profile?.is_premium && profile?.premium_until) {
      const existing = new Date(profile.premium_until);
      if (existing > premiumBase) premiumBase = existing;
    }
    const premiumUntil = addMonths(premiumBase, months).toISOString();
    const periodStart = new Date().toISOString();

    // Update payment
    await supabase.from('payments').update({
      status: 'paid',
      paid_at: new Date().toISOString(),
      raw: orderData,
    }).eq('id', payment.id);

    // Update profile
    await supabase.from('profiles').update({
      is_premium: true,
      premium_until: premiumUntil,
    }).eq('id', payment.user_id);

    // Deactivate old subs
    await supabase.from('subscriptions')
      .update({ status: 'cancelled' })
      .eq('user_id', payment.user_id)
      .neq('status', 'cancelled');

    // Create active subscription
    const { data: newSub } = await supabase.from('subscriptions').insert({
      user_id: payment.user_id,
      plan_id: payment.plan_id,
      plan_name: planData?.name || planKey,
      amount: payment.amount,
      interval: INTERVAL_MAP[planKey] || 'month',
      status: 'active',
      next_billing_at: premiumUntil,
      cancel_at_period_end: false,
      payment_method: 'purpl',
      payment_reference: payment.reference,
      processor_txn_id: orderData?.id || orderId,
    }).select().single();

    console.log("[confirm] ✓ subscription created:", newSub?.id);

    // Idempotent receipt
    try {
      const { data: existingReceipt } = await supabase
        .from('receipts')
        .select('id')
        .eq('payment_id', payment.id)
        .maybeSingle();

      if (!existingReceipt) {
        const { data: userProfile } = await supabase
          .from('profiles')
          .select('email, full_name')
          .eq('id', payment.user_id)
          .single();

        await supabase.from('receipts').insert({
          user_id: payment.user_id,
          payment_id: payment.id,
          provider: 'purpl',
          provider_txn_id: orderData?.id || orderId,
          plan_name: planData?.name || planKey,
          interval: INTERVAL_MAP[planKey] || 'month',
          amount_cents: payment.amount,
          currency: payment.currency || 'USD',
          paid_at: new Date().toISOString(),
          period_start: periodStart,
          period_end: premiumUntil,
          extra: {
            order_id: orderId,
            merchant_reference: payment.reference,
            billing_name: userProfile?.full_name,
            billing_email: userProfile?.email,
          },
        });
        console.log("[confirm] ✓ receipt created");
      }
    } catch (e) {
      console.warn("[confirm] receipt creation failed (non-fatal):", e);
    }

    // Send email (non-blocking)
    try {
      const { data: emailProfile } = await supabase
        .from('profiles')
        .select('email, full_name')
        .eq('id', payment.user_id)
        .single();

      if (emailProfile?.email) {
        await supabase.functions.invoke('send-subscription-email', {
          body: {
            type: 'payment-confirmation',
            email: emailProfile.email,
            userName: emailProfile.full_name || emailProfile.email,
            planName: planData?.name || planKey,
            amount: payment.amount / 100,
            currency: payment.currency || 'USD',
            expiryDate: premiumUntil,
          },
        });
      }
    } catch (e) {
      console.warn("[confirm] email failed (non-fatal):", e);
    }

    console.log("[confirm] === USER UPGRADED SUCCESSFULLY ===");
    return Response.redirect(`${APP_BASE}/payment/success?paymentId=${payment.id}`, 302);

  } catch (e) {
    console.error("[confirm] unexpected error:", e);
    const url = new URL(req.url);
    const pid = url.searchParams.get('paymentId') || '';
    return Response.redirect(`${APP_BASE}/payment/confirm?paymentId=${pid}`, 302);
  }
});
