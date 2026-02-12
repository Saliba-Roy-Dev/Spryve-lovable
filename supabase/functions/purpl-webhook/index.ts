import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    // Verify webhook signature for security
    const signature = req.headers.get('x-purpl-signature') || req.headers.get('x-webhook-signature');
    const webhookSecret = Deno.env.get('PURPL_WEBHOOK_SECRET');
    
    if (!webhookSecret) {
      console.error("PURPL_WEBHOOK_SECRET not configured");
      return new Response(
        JSON.stringify({ error: "Webhook secret not configured" }), 
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const rawBody = await req.text();
    
    // SECURITY: Signature verification is MANDATORY - reject requests without valid signatures
    if (!signature) {
      console.error("Missing webhook signature - rejecting request");
      return new Response(
        JSON.stringify({ error: "Missing signature" }), 
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    // Verify HMAC signature
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(webhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    
    const expectedSignatureBuffer = await crypto.subtle.sign(
      'HMAC',
      key,
      encoder.encode(rawBody)
    );
    
    const expectedSignature = btoa(String.fromCharCode(...new Uint8Array(expectedSignatureBuffer)));
    
    if (signature !== expectedSignature) {
      console.error("Invalid webhook signature");
      return new Response(
        JSON.stringify({ error: "Invalid signature" }), 
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }
    
    console.log("Webhook signature verified successfully");

    const webhookData = JSON.parse(rawBody);
    console.log("Purpl webhook received:", JSON.stringify(webhookData, null, 2));

    // SECURITY: Timestamp validation to prevent replay attacks
    const webhookTimestamp = webhookData?.timestamp || webhookData?.created_at || webhookData?.data?.timestamp;
    if (webhookTimestamp) {
      const timestampMs = typeof webhookTimestamp === 'number' 
        ? (webhookTimestamp > 1e12 ? webhookTimestamp : webhookTimestamp * 1000)
        : new Date(webhookTimestamp).getTime();
      
      const now = Date.now();
      const maxAge = 2 * 60 * 1000; // 2 minutes – tightened from 5 min
      
      if (Math.abs(now - timestampMs) > maxAge) {
        console.error("Webhook timestamp too old or in future:", { webhookTimestamp, timestampMs, now, diff: now - timestampMs });
        return new Response(
          JSON.stringify({ error: "Webhook timestamp expired" }), 
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
      console.log("Webhook timestamp validated:", { age: now - timestampMs, maxAge });
    } else {
      // SECURITY: Reject webhooks without timestamps to prevent replay attacks
      console.error("No timestamp in webhook payload - rejecting for security");
      return new Response(
        JSON.stringify({ error: "Missing webhook timestamp" }), 
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Extract order and payment info from webhook
    const status = (webhookData?.status || webhookData?.type || "").toLowerCase();
    const isPaid = status.includes("paid") || status.includes("success") || status.includes("complete");
    
    const orderId = webhookData?.order?.id ?? 
                    webhookData?.data?.order?.id ?? 
                    webhookData?.data?.id ?? 
                    webhookData?.id;

    const paymentId = webhookData?.payment?.id ?? 
                      webhookData?.data?.payment?.id ?? 
                      webhookData?.payment_id;

    const merchantReference = webhookData?.merchant_reference ?? 
                              webhookData?.data?.merchant_reference ??
                              webhookData?.order?.merchant_reference;

    const eventId = webhookData?.event_id || `${orderId}-${Date.now()}`;

    if (!orderId) {
      console.error("Missing orderId in webhook");
      return new Response(
        JSON.stringify({ error: "Missing orderId" }), 
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    console.log("Processing order:", orderId, "Status:", status, "Paid:", isPaid);

    // Check for duplicate webhook (idempotency)
    const { data: existingEvent } = await supabase
      .from('webhook_events')
      .select('id')
      .eq('event_id', eventId)
      .maybeSingle();

    if (existingEvent) {
      console.log("Duplicate webhook event, skipping:", eventId);
      return new Response(
        JSON.stringify({ ok: true, duplicate: true }), 
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Determine event type from payload
    const eventType = isPaid ? 'payment_succeeded' 
      : status.includes('fail') ? 'payment_failed'
      : status.includes('cancel') ? 'payment_cancelled'
      : status || 'unknown';

    // Log webhook event with enriched fields
    await supabase.from('webhook_events').insert({
      provider: 'purpl',
      event_id: eventId,
      order_id: orderId,
      payload: webhookData,
      event_type: eventType,
      merchant_reference: merchantReference || null,
      received_at: new Date().toISOString(),
      status: 'processed'
    });

    if (!isPaid) {
      console.log("Skipping non-paid event");
      return new Response(
        JSON.stringify({ ok: true, skipped: true }), 
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Find payment by purpl_order_id first, then by merchant_reference
    let payment: any = null;

    const { data: paymentByOrder } = await supabase
      .from('payments')
      .select('*')
      .eq('purpl_order_id', orderId)
      .maybeSingle();

    payment = paymentByOrder;

    if (!payment && merchantReference) {
      const { data: paymentByRef } = await supabase
        .from('payments')
        .select('*')
        .eq('reference', merchantReference)
        .maybeSingle();
      payment = paymentByRef;
    }

    if (!payment) {
      // Fallback: check payment_links for older records
      const { data: linkData } = await supabase
        .from('payment_links')
        .select('user_id, plan_key')
        .eq('order_id', orderId)
        .maybeSingle();

      if (linkData) {
        console.log("Found payment link, upgrading user via legacy flow");
        const planMonths: Record<string, number> = {
          monthly: 1,
          quarterly: 3,
          yearly: 12
        };
        const months = planMonths[linkData.plan_key] || 1;
        const premiumUntil = addMonths(new Date(), months).toISOString();

        await supabase
          .from('profiles')
          .update({ is_premium: true, premium_until: premiumUntil })
          .eq('id', linkData.user_id);

        return new Response(
          JSON.stringify({ ok: true, legacy: true }), 
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      console.error("No payment found for order:", orderId, "merchant_reference:", merchantReference);
      return new Response(
        JSON.stringify({ ok: true, missing: "payment" }), 
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Check if already processed (idempotency) — check both 'paid' and 'succeeded' statuses
    if (payment.status === 'paid' || payment.status === 'succeeded') {
      console.log("Payment already processed:", payment.id, "status:", payment.status);
      return new Response(
        JSON.stringify({ ok: true, already_processed: true }), 
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    console.log("Processing payment:", payment.id, "for user:", payment.user_id);

    // Update payment status to 'paid'
    const { error: paymentUpdateError } = await supabase
      .from('payments')
      .update({ 
        status: 'paid',
        purpl_payment_id: paymentId,
        paid_at: new Date().toISOString(),
        raw: webhookData
      })
      .eq('id', payment.id);

    if (paymentUpdateError) {
      console.error("CRITICAL: Failed to update payment:", paymentUpdateError);
    } else {
      console.log("✓ Payment status updated to 'paid'");
    }

    // Get plan details
    const { data: plan } = await supabase
      .from('plans')
      .select('slug, name')
      .eq('id', payment.plan_id)
      .single();

    if (!plan) {
      console.error("CRITICAL: Plan not found:", payment.plan_id);
      return new Response(
        JSON.stringify({ ok: true, error: "plan_not_found" }), 
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Calculate subscription period
    const planMonths: Record<string, number> = {
      monthly: 1,
      quarterly: 3,
      yearly: 12
    };
    const months = planMonths[plan.slug] || 1;
    const currentPeriodEnd = addMonths(new Date(), months);
    const currentPeriodStart = new Date();

    console.log("Plan details:", { slug: plan.slug, months, currentPeriodEnd });

    // CRITICAL: Update profile premium status FIRST (this is what useIsPaid checks)
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ 
        is_premium: true, 
        premium_until: currentPeriodEnd.toISOString() 
      })
      .eq('id', payment.user_id);

    if (profileError) {
      console.error("CRITICAL: Failed to update profile:", profileError);
    } else {
      console.log("✓ Profile updated: is_premium=true, premium_until=", currentPeriodEnd.toISOString());
    }

    // Deactivate old subscriptions
    const { error: deactivateError } = await supabase
      .from('subscriptions')
      .update({ status: 'cancelled' })
      .eq('user_id', payment.user_id)
      .neq('status', 'cancelled');

    if (deactivateError) {
      console.error("Warning: Failed to deactivate old subscriptions:", deactivateError);
    } else {
      console.log("✓ Deactivated old subscriptions");
    }

    // Create new active subscription
    const intervalMap: Record<string, string> = {
      monthly: 'month',
      quarterly: 'quarter',
      yearly: 'year'
    };
    
    const { data: newSub, error: subError } = await supabase
      .from('subscriptions')
      .insert({
        user_id: payment.user_id,
        plan_id: payment.plan_id,
        plan_name: plan.name,
        amount: payment.amount,
        interval: intervalMap[plan.slug] || 'month',
        status: 'active',
        next_billing_at: currentPeriodEnd.toISOString(),
        cancel_at_period_end: false,
        payment_method: 'purpl',
        payment_reference: orderId,
        processor_txn_id: paymentId
      })
      .select()
      .single();

    if (subError) {
      console.error("CRITICAL: Failed to create subscription:", subError);
    } else {
      console.log("✓ New active subscription created:", newSub.id);
    }

    // --- RECEIPT CREATION (idempotent) ---
    try {
      // Check if receipt already exists for this payment
      const { data: existingReceipt } = await supabase
        .from('receipts')
        .select('id')
        .eq('payment_id', payment.id)
        .maybeSingle();

      if (existingReceipt) {
        console.log("✓ Receipt already exists for payment:", payment.id);
      } else {
        const { data: profile } = await supabase
          .from('profiles')
          .select('email, full_name')
          .eq('id', payment.user_id)
          .single();

        const { error: receiptError } = await supabase
          .from('receipts')
          .insert({
            user_id: payment.user_id,
            payment_id: payment.id,
            provider: 'purpl',
            provider_txn_id: paymentId || orderId,
            plan_name: plan.name,
            interval: intervalMap[plan.slug] || 'month',
            amount_cents: payment.amount,
            currency: payment.currency || 'USD',
            paid_at: new Date().toISOString(),
            period_start: currentPeriodStart.toISOString(),
            period_end: currentPeriodEnd.toISOString(),
            extra: {
              order_id: orderId,
              merchant_reference: merchantReference || payment.reference,
              billing_name: profile?.full_name || null,
              billing_email: profile?.email || null,
              webhook_event_id: eventId,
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
    console.log("User ID:", payment.user_id);
    console.log("Profile: is_premium=true, premium_until=", currentPeriodEnd.toISOString());
    console.log("Subscription: status=active, subscription_id=", newSub?.id);

    // Send email notification
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('email, full_name')
        .eq('id', payment.user_id)
        .single();

      if (profile?.email) {
        await supabase.functions.invoke('send-subscription-email', {
          body: {
            type: 'payment-confirmation',
            email: profile.email,
            userName: profile.full_name || profile.email,
            planName: plan.name,
            amount: payment.amount / 100,
            currency: payment.currency || 'USD',
            expiryDate: currentPeriodEnd.toISOString()
          }
        });
        console.log("✓ Confirmation email sent");
      }
    } catch (emailError) {
      console.error("Email error (non-fatal):", emailError);
    }

    return new Response(
      JSON.stringify({ ok: true }), 
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Webhook error:", error);
    return new Response(
      JSON.stringify({ error: String(error) }), 
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
