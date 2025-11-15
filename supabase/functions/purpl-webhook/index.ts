import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createHmac } from "https://deno.land/std@0.177.0/node/crypto.ts";
import { timingSafeEqual } from "https://deno.land/std@0.177.0/node/crypto.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-purpl-signature',
};

const PLANS = {
  monthly: { cents: 1500, label: "Ignitia Premium Plan - 1 Month" },
  quarterly: { cents: 4000, label: "Ignitia Premium Plan - 3 Months" },
  yearly: { cents: 15000, label: "Ignitia Premium Plan - 1 Year" }
} as const;

function verifySignature(payload: string, signature: string, secret: string): boolean {
  try {
    const hmac = createHmac('sha256', secret);
    hmac.update(payload);
    const expectedSignature = hmac.digest('hex');
    
    const sigBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expectedSignature);
    
    if (sigBuffer.length !== expectedBuffer.length) {
      return false;
    }
    
    return timingSafeEqual(sigBuffer, expectedBuffer);
  } catch (error) {
    console.error('Signature verification error:', error);
    return false;
  }
}

async function generateReceiptNumber(supabase: any): Promise<string> {
  const year = new Date().getFullYear();
  
  // Count existing receipts to get next number
  const { count } = await supabase
    .from('receipts_purpl')
    .select('*', { count: 'exact', head: true });
  
  const nextNum = (count || 0) + 1;
  const paddedNum = String(nextNum).padStart(6, '0');
  
  return `IG-${year}-${paddedNum}`;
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

    const rawBody = await req.text();
    const payload = JSON.parse(rawBody);
    
    console.log('Received webhook payload:', JSON.stringify(payload, null, 2));

    // Verify signature if webhook secret is configured
    const webhookSecret = Deno.env.get('PURPL_WEBHOOK_SECRET');
    if (webhookSecret) {
      const signature = req.headers.get('x-purpl-signature');
      if (!signature || !verifySignature(rawBody, signature, webhookSecret)) {
        console.error('Invalid webhook signature');
        return new Response(
          JSON.stringify({ error: 'Invalid signature' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      console.log('Webhook signature verified');
    }

    const orderId = payload.order_id || payload.orderId || payload.id;
    const status = payload.status?.toLowerCase();
    const reference = payload.reference || payload.transaction_id;

    if (!orderId) {
      console.error('Missing orderId in webhook payload');
      return new Response(
        JSON.stringify({ error: 'Missing orderId' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Find payment record
    const { data: payment, error: fetchError } = await supabaseClient
      .from('payments_purpl')
      .select('*')
      .eq('order_id', orderId)
      .single();

    if (fetchError || !payment) {
      console.error('Payment not found for order:', orderId, fetchError);
      return new Response(
        JSON.stringify({ error: 'Payment not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Found payment:', payment.id);

    // Update payment based on status
    let updateData: any = {
      raw_event: payload,
      reference: reference || payment.reference
    };

    if (status === 'paid' || status === 'completed' || status === 'success') {
      updateData.status = 'paid';
      updateData.paid_at = new Date().toISOString();
      console.log('Marking payment as paid');
    } else if (status === 'failed' || status === 'declined') {
      updateData.status = 'failed';
      console.log('Marking payment as failed');
    } else if (status === 'canceled' || status === 'cancelled') {
      updateData.status = 'canceled';
      console.log('Marking payment as canceled');
    }

    const { error: updateError } = await supabaseClient
      .from('payments_purpl')
      .update(updateData)
      .eq('id', payment.id);

    if (updateError) {
      console.error('Failed to update payment:', updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to update payment' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // If paid, create receipt and update subscription
    if (updateData.status === 'paid') {
      // Check if receipt already exists
      const { data: existingReceipt } = await supabaseClient
        .from('receipts_purpl')
        .select('id')
        .eq('payment_id', payment.id)
        .maybeSingle();

      if (!existingReceipt) {
        const plan = PLANS[payment.plan_key as keyof typeof PLANS];
        const receiptNo = await generateReceiptNumber(supabaseClient);

        // Get user profile for receipt
        const { data: profile } = await supabaseClient
          .from('profiles')
          .select('email, full_name')
          .eq('id', payment.user_id)
          .maybeSingle();

        const { error: receiptError } = await supabaseClient
          .from('receipts_purpl')
          .insert({
            payment_id: payment.id,
            user_id: payment.user_id,
            receipt_no: receiptNo,
            billing_name: profile?.full_name || null,
            billing_email: profile?.email || null,
            line_description: plan.label,
            amount_cents: payment.amount_cents,
            currency: payment.currency
          });

        if (receiptError) {
          console.error('Failed to create receipt:', receiptError);
        } else {
          console.log('Receipt created:', receiptNo);
        }
      }

      // Update or create subscription
      const { data: existingSub } = await supabaseClient
        .from('subscriptions')
        .select('*')
        .eq('user_id', payment.user_id)
        .eq('plan_id', payment.plan_key)
        .maybeSingle();

      const now = new Date();
      let nextBillingDate: Date;

      if (payment.plan_key === 'monthly') {
        nextBillingDate = new Date(now.setMonth(now.getMonth() + 1));
      } else if (payment.plan_key === 'quarterly') {
        nextBillingDate = new Date(now.setMonth(now.getMonth() + 3));
      } else {
        nextBillingDate = new Date(now.setFullYear(now.getFullYear() + 1));
      }

      if (existingSub) {
        const { error: subError } = await supabaseClient
          .from('subscriptions')
          .update({
            status: 'active',
            next_billing_at: nextBillingDate.toISOString(),
            processor_txn_id: reference || payment.reference
          })
          .eq('id', existingSub.id);

        if (subError) {
          console.error('Failed to update subscription:', subError);
        } else {
          console.log('Subscription updated:', existingSub.id);
        }
      } else {
        const plan = PLANS[payment.plan_key as keyof typeof PLANS];
        const { error: subError } = await supabaseClient
          .from('subscriptions')
          .insert({
            user_id: payment.user_id,
            plan_id: payment.plan_key,
            plan_name: plan.label,
            amount: payment.amount_cents / 100,
            interval: payment.plan_key,
            status: 'active',
            payment_method: 'card',
            processor_txn_id: reference || payment.reference,
            next_billing_at: nextBillingDate.toISOString()
          });

        if (subError) {
          console.error('Failed to create subscription:', subError);
        } else {
          console.log('Subscription created');
        }
      }
    }

    return new Response(
      JSON.stringify({ ok: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error in purpl-webhook:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});