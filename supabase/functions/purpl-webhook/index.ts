import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

const PLAN_MONTHS: Record<string, number> = { monthly: 1, quarterly: 3, yearly: 12 };
const INTERVAL_MAP: Record<string, string> = { monthly: 'month', quarterly: 'quarter', yearly: 'year' };

serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    // ── Signature verification ──
    const signature = req.headers.get('x-purpl-signature') || req.headers.get('x-webhook-signature');
    const webhookSecret = Deno.env.get('PURPL_WEBHOOK_SECRET');

    if (!webhookSecret) {
      console.error("[webhook] PURPL_WEBHOOK_SECRET not configured");
      return new Response(JSON.stringify({ error: "Webhook secret not configured" }), { status: 500, headers: { "Content-Type": "application/json" } });
    }

    const rawBody = await req.text();

    if (!signature) {
      console.error("[webhook] Missing signature header");
      return new Response(JSON.stringify({ error: "Missing signature" }), { status: 401, headers: { "Content-Type": "application/json" } });
    }

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(webhookSecret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const expectedBuf = await crypto.subtle.sign('HMAC', key, encoder.encode(rawBody));
    const expectedSig = btoa(String.fromCharCode(...new Uint8Array(expectedBuf)));

    if (signature !== expectedSig) {
      console.error("[webhook] Invalid signature");
      return new Response(JSON.stringify({ error: "Invalid signature" }), { status: 401, headers: { "Content-Type": "application/json" } });
    }

    // ── Timestamp replay protection (2 min) ──
    const webhookData = JSON.parse(rawBody);
    const webhookTs = webhookData?.timestamp || webhookData?.created_at || webhookData?.data?.timestamp;

    if (webhookTs) {
      const tsMs = typeof webhookTs === 'number'
        ? (webhookTs > 1e12 ? webhookTs : webhookTs * 1000)
        : new Date(webhookTs).getTime();
      if (Math.abs(Date.now() - tsMs) > 2 * 60 * 1000) {
        console.error("[webhook] Timestamp expired");
        return new Response(JSON.stringify({ error: "Timestamp expired" }), { status: 400, headers: { "Content-Type": "application/json" } });
      }
    } else {
      console.error("[webhook] Missing timestamp");
      return new Response(JSON.stringify({ error: "Missing timestamp" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    console.log("[webhook] signature + timestamp verified");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // ── Extract fields ──
    const status = (webhookData?.status || webhookData?.type || "").toLowerCase();
    const isPaid = status.includes("paid") || status.includes("success") || status.includes("complete");
    const orderId = webhookData?.order?.id ?? webhookData?.data?.order?.id ?? webhookData?.data?.id ?? webhookData?.id;
    const paymentIdFromWebhook = webhookData?.payment?.id ?? webhookData?.data?.payment?.id ?? webhookData?.payment_id;
    const merchantRef = webhookData?.merchant_reference ?? webhookData?.data?.merchant_reference ?? webhookData?.order?.merchant_reference;
    const eventId = webhookData?.event_id || `${orderId}-${Date.now()}`;

    if (!orderId) {
      console.error("[webhook] Missing orderId");
      return new Response(JSON.stringify({ error: "Missing orderId" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    console.log("[webhook] order:", orderId, "status:", status, "paid:", isPaid);

    // ── Idempotency check ──
    const { data: existing } = await supabase.from('webhook_events').select('id').eq('event_id', eventId).maybeSingle();
    if (existing) {
      console.log("[webhook] duplicate event:", eventId);
      return new Response(JSON.stringify({ ok: true, duplicate: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // ── Log event ──
    const eventType = isPaid ? 'payment_succeeded'
      : status.includes('fail') ? 'payment_failed'
      : status.includes('cancel') ? 'payment_cancelled'
      : status || 'unknown';

    await supabase.from('webhook_events').insert({
      provider: 'purpl',
      event_id: eventId,
      order_id: orderId,
      payload: webhookData,
      event_type: eventType,
      merchant_reference: merchantRef || null,
      received_at: new Date().toISOString(),
      status: 'processed',
    });

    if (!isPaid) {
      console.log("[webhook] non-paid event, done");
      return new Response(JSON.stringify({ ok: true, skipped: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // ── Find payment row ──
    let payment: any = null;

    const { data: byOrder } = await supabase.from('payments').select('*').eq('purpl_order_id', orderId).maybeSingle();
    payment = byOrder;

    if (!payment && merchantRef) {
      const { data: byRef } = await supabase.from('payments').select('*').eq('reference', merchantRef).maybeSingle();
      payment = byRef;
    }

    if (!payment) {
      // Legacy fallback via payment_links
      const { data: link } = await supabase.from('payment_links').select('user_id, plan_key').eq('order_id', orderId).maybeSingle();
      if (link) {
        const months = PLAN_MONTHS[link.plan_key] || 1;
        await supabase.from('profiles').update({
          is_premium: true,
          premium_until: addMonths(new Date(), months).toISOString(),
        }).eq('id', link.user_id);
        return new Response(JSON.stringify({ ok: true, legacy: true }), { status: 200, headers: { "Content-Type": "application/json" } });
      }

      console.error("[webhook] no payment found for order:", orderId);
      return new Response(JSON.stringify({ ok: true, missing: "payment" }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // ── Already processed? ──
    if (payment.status === 'paid' || payment.status === 'succeeded' || payment.status === 'completed') {
      console.log("[webhook] already processed:", payment.id);
      return new Response(JSON.stringify({ ok: true, already_processed: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    console.log("[webhook] activating user:", payment.user_id);

    // ── Update payment ──
    await supabase.from('payments').update({
      status: 'paid',
      purpl_payment_id: paymentIdFromWebhook,
      paid_at: new Date().toISOString(),
      raw: webhookData,
    }).eq('id', payment.id);

    // ── Get plan ──
    const { data: plan } = await supabase.from('plans').select('slug, name').eq('id', payment.plan_id).single();
    if (!plan) {
      console.error("[webhook] plan not found:", payment.plan_id);
      return new Response(JSON.stringify({ ok: true, error: "plan_not_found" }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    const months = PLAN_MONTHS[plan.slug] || 1;

    // Check existing premium to extend
    const { data: profile } = await supabase.from('profiles').select('is_premium, premium_until, email, full_name').eq('id', payment.user_id).single();

    let premiumBase = new Date();
    if (profile?.is_premium && profile?.premium_until) {
      const existing = new Date(profile.premium_until);
      if (existing > premiumBase) premiumBase = existing;
    }
    const premiumUntil = addMonths(premiumBase, months);
    const periodStart = new Date();

    // ── Update profile ──
    await supabase.from('profiles').update({
      is_premium: true,
      premium_until: premiumUntil.toISOString(),
    }).eq('id', payment.user_id);

    console.log("[webhook] ✓ profile updated, premium_until:", premiumUntil.toISOString());

    // ── Deactivate old subs ──
    await supabase.from('subscriptions')
      .update({ status: 'cancelled' })
      .eq('user_id', payment.user_id)
      .neq('status', 'cancelled');

    // ── Create new subscription ──
    const { data: newSub } = await supabase.from('subscriptions').insert({
      user_id: payment.user_id,
      plan_id: payment.plan_id,
      plan_name: plan.name,
      amount: payment.amount,
      interval: INTERVAL_MAP[plan.slug] || 'month',
      status: 'active',
      next_billing_at: premiumUntil.toISOString(),
      cancel_at_period_end: false,
      payment_method: 'purpl',
      payment_reference: orderId,
      processor_txn_id: paymentIdFromWebhook,
    }).select().single();

    console.log("[webhook] ✓ subscription:", newSub?.id);

    // ── Idempotent receipt ──
    try {
      const { data: existingReceipt } = await supabase.from('receipts').select('id').eq('payment_id', payment.id).maybeSingle();
      if (!existingReceipt) {
        await supabase.from('receipts').insert({
          user_id: payment.user_id,
          payment_id: payment.id,
          provider: 'purpl',
          provider_txn_id: paymentIdFromWebhook || orderId,
          plan_name: plan.name,
          interval: INTERVAL_MAP[plan.slug] || 'month',
          amount_cents: payment.amount,
          currency: payment.currency || 'USD',
          paid_at: new Date().toISOString(),
          period_start: periodStart.toISOString(),
          period_end: premiumUntil.toISOString(),
          extra: {
            order_id: orderId,
            merchant_reference: merchantRef || payment.reference,
            billing_name: profile?.full_name,
            billing_email: profile?.email,
            webhook_event_id: eventId,
          },
        });
        console.log("[webhook] ✓ receipt created");
      }
    } catch (e) {
      console.warn("[webhook] receipt error (non-fatal):", e);
    }

    // ── Email (non-blocking) ──
    try {
      if (profile?.email) {
        await supabase.functions.invoke('send-subscription-email', {
          body: {
            type: 'payment-confirmation',
            email: profile.email,
            userName: profile.full_name || profile.email,
            planName: plan.name,
            amount: payment.amount / 100,
            currency: payment.currency || 'USD',
            expiryDate: premiumUntil.toISOString(),
          },
        });
      }
    } catch (e) {
      console.warn("[webhook] email error (non-fatal):", e);
    }

    console.log("[webhook] === USER UPGRADED SUCCESSFULLY ===");
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "Content-Type": "application/json" } });

  } catch (error) {
    console.error("[webhook] error:", error);
    return new Response(JSON.stringify({ error: String(error) }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});
