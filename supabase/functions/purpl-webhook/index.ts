import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';
import { createHmac, timingSafeEqual } from "node:crypto";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Purpl webhook received');

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get raw body for replay protection and signature verification
    const rawBody = await req.text();
    const payload = JSON.parse(rawBody);
    
    const {
      order_id,
      status,
      id: providerPaymentId,
      amount,
      currency,
      metadata,
      timestamp,
    } = payload;

    // Replay protection: Check timestamp (reject webhooks older than 5 minutes)
    if (timestamp) {
      const webhookTime = new Date(timestamp).getTime();
      const currentTime = Date.now();
      const fiveMinutes = 5 * 60 * 1000;
      
      if (currentTime - webhookTime > fiveMinutes) {
        console.error('Webhook too old:', { timestamp, age: currentTime - webhookTime });
        return new Response(
          JSON.stringify({ error: 'Webhook timestamp too old' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Replay protection: Check for duplicate event_id
    if (providerPaymentId) {
      const { data: existingEvent } = await supabase
        .from('webhook_events')
        .select('id')
        .eq('provider', 'purpl')
        .eq('event_id', providerPaymentId)
        .maybeSingle();

      if (existingEvent) {
        console.warn('Duplicate webhook detected:', providerPaymentId);
        return new Response(
          JSON.stringify({ 
            success: true, 
            message: 'Webhook already processed',
            order_id,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Store webhook event to prevent replays
      await supabase
        .from('webhook_events')
        .insert({
          provider: 'purpl',
          event_id: providerPaymentId,
          order_id: order_id,
          payload: payload,
        });
    }

    // Fetch webhook secret from settings
    const { data: settingsData } = await supabase
      .from('payment_integration_settings')
      .select('config')
      .eq('provider', 'purpl')
      .maybeSingle();

    const webhookSecret = settingsData?.config?.webhook_secret;

    const signature = req.headers.get('x-purpl-signature');

    // Verify webhook signature (required in production)
    if (webhookSecret) {
      if (!signature) {
        console.error('Webhook signature missing but secret is configured');
        return new Response(
          JSON.stringify({ error: 'Signature required' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Verify HMAC-SHA256 signature
      const expectedSignature = createHmac('sha256', webhookSecret)
        .update(rawBody)
        .digest('hex');

      // Use timing-safe comparison to prevent timing attacks
      try {
        const actualBuffer = Buffer.from(signature, 'hex');
        const expectedBuffer = Buffer.from(expectedSignature, 'hex');

        if (actualBuffer.length !== expectedBuffer.length || 
            !timingSafeEqual(actualBuffer, expectedBuffer)) {
          console.error('Invalid webhook signature');
          return new Response(
            JSON.stringify({ error: 'Invalid signature' }),
            { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      } catch (error) {
        console.error('Signature verification failed:', error);
        return new Response(
          JSON.stringify({ error: 'Invalid signature format' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('Webhook signature verified successfully');
    } else {
      console.warn('Webhook secret not configured - accepting without verification (DEVELOPMENT MODE ONLY)');
    }

    const payload = JSON.parse(rawBody);
    console.log('Webhook payload:', JSON.stringify(payload, null, 2));

    const {
      order_id,
      status,
      id: providerPaymentId,
      amount,
      currency,
      metadata,
      timestamp,
    } = payload;

    if (!order_id) {
      throw new Error('Missing order_id in webhook payload');
    }

    // Replay attack protection: Check if webhook event already processed
    const eventId = providerPaymentId || `${order_id}_${timestamp || Date.now()}`;
    
    const { data: existingEvent, error: eventCheckError } = await supabase
      .from('webhook_events')
      .select('id')
      .eq('provider', 'purpl')
      .eq('event_id', eventId)
      .maybeSingle();

    if (existingEvent) {
      console.log('Webhook event already processed (replay detected):', eventId);
      return new Response(
        JSON.stringify({ 
          success: true,
          message: 'Event already processed',
          order_id,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Timestamp validation: Reject webhooks older than 5 minutes
    if (timestamp) {
      const webhookTime = new Date(timestamp).getTime();
      const currentTime = Date.now();
      const fiveMinutes = 5 * 60 * 1000;
      
      if (currentTime - webhookTime > fiveMinutes) {
        console.error('Webhook timestamp too old:', {
          timestamp,
          age: currentTime - webhookTime,
        });
        return new Response(
          JSON.stringify({ error: 'Webhook timestamp too old' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Record webhook event to prevent replay
    const { error: recordError } = await supabase
      .from('webhook_events')
      .insert({
        provider: 'purpl',
        event_id: eventId,
        order_id,
        payload,
      });

    if (recordError) {
      console.error('Failed to record webhook event:', recordError);
      // Continue processing even if recording fails (idempotency check already done)
    }

    // Find payment by reference
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .select('*')
      .eq('reference', order_id)
      .single();

    if (paymentError || !payment) {
      console.error('Payment not found for order_id:', order_id);
      return new Response(
        JSON.stringify({ error: 'Payment not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Found payment:', payment.id);

    // Validate amount and currency
    if (amount && payment.amount !== amount / 100) {
      console.warn(`Amount mismatch: expected ${payment.amount}, got ${amount / 100}`);
    }

    if (currency && payment.currency !== currency) {
      console.warn(`Currency mismatch: expected ${payment.currency}, got ${currency}`);
    }

    // Handle status
    if (status === 'success' || status === 'completed' || status === 'succeeded') {
      console.log('Processing successful payment');

      // Update payment status
      const { error: updateError } = await supabase
        .from('payments')
        .update({
          status: 'succeeded',
          provider_payment_id: providerPaymentId,
          metadata: {
            ...payment.metadata,
            webhook_received_at: new Date().toISOString(),
            webhook_payload: payload,
          },
          updated_at: new Date().toISOString(),
        })
        .eq('id', payment.id);

      if (updateError) {
        console.error('Failed to update payment:', updateError);
        throw updateError;
      }

      console.log('Payment updated to succeeded');

      // Activate subscription
      const planId = payment.metadata?.plan_id;

      if (planId) {
        // Check if subscription exists
        const { data: existingSub } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', payment.user_id)
          .eq('plan_id', planId)
          .maybeSingle();

        if (existingSub) {
          // Update existing subscription
          await supabase
            .from('subscriptions')
            .update({
              status: 'active',
              payment_reference: order_id,
              processor_txn_id: providerPaymentId,
              updated_at: new Date().toISOString(),
            })
            .eq('id', existingSub.id);

          console.log('Subscription updated:', existingSub.id);
        } else {
          // Create new subscription
          const { data: plan } = await supabase
            .from('plans')
            .select('*')
            .eq('id', planId)
            .single();

          if (plan) {
            await supabase
              .from('subscriptions')
              .insert({
                user_id: payment.user_id,
                plan_id: planId,
                plan_name: plan.name,
                amount: payment.amount,
                interval: 'monthly', // Adjust based on plan
                status: 'active',
                payment_reference: order_id,
                processor_txn_id: providerPaymentId,
              });

            console.log('Subscription created');
          }
        }
      }

      // Create receipt if receipts table exists
      try {
        await supabase
          .from('receipts')
          .insert({
            user_id: payment.user_id,
            provider: 'purpl',
            provider_txn_id: providerPaymentId || order_id,
            amount_cents: Math.round(payment.amount * 100),
            currency: payment.currency,
            plan_name: payment.metadata?.plan_name || 'Subscription',
            interval: 'monthly',
            paid_at: new Date().toISOString(),
            extra: {
              payment_id: payment.id,
              order_id: order_id,
            },
          });

        console.log('Receipt created');
      } catch (receiptError) {
        console.warn('Could not create receipt (table may not exist):', receiptError);
      }

      console.log('Payment flow completed successfully');

    } else if (status === 'failed' || status === 'cancelled') {
      console.log('Processing failed/cancelled payment');

      await supabase
        .from('payments')
        .update({
          status: 'failed',
          metadata: {
            ...payment.metadata,
            webhook_received_at: new Date().toISOString(),
            webhook_payload: payload,
          },
          updated_at: new Date().toISOString(),
        })
        .eq('id', payment.id);

      console.log('Payment marked as failed');
    } else {
      console.log('Unhandled payment status:', status);
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Webhook processed',
        order_id,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in purpl-webhook:', {
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
    return new Response(
      JSON.stringify({ 
        success: false,
        error: 'Webhook processing failed'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
