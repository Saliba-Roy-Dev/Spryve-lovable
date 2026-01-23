import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Verify admin authentication
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401,
        },
      );
    }

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(
      authHeader.replace('Bearer ', '')
    );
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication token' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401,
        },
      );
    }

    // Verify user is admin using the canonical admin_users table
    const { data: adminData, error: adminError } = await supabaseClient
      .from('admin_users')
      .select('user_id, role')
      .eq('user_id', user.id)
      .maybeSingle();

    if (adminError || !adminData) {
      console.error('Admin verification failed:', adminError);
      return new Response(
        JSON.stringify({ error: 'Admin access required' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 403,
        },
      );
    }

    // Parse request body
    const { eventId, status, notes } = await req.json();

    if (!eventId || !status) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: eventId, status' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        },
      );
    }

    if (!['verified', 'rejected'].includes(status)) {
      return new Response(
        JSON.stringify({ error: 'Invalid status. Must be "verified" or "rejected"' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        },
      );
    }

    console.log('Verifying payment event:', { eventId, status, adminId: user.id });

    // Fetch the payment event
    const { data: event, error: eventError } = await supabaseClient
      .from('payment_events')
      .select('*, subscriptions!inner(id, plan_name, amount, user_id)')
      .eq('id', eventId)
      .single();

    if (eventError || !event) {
      console.error('Payment event not found:', eventError);
      return new Response(
        JSON.stringify({ error: 'Payment event not found' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404,
        },
      );
    }

    // Check if already processed
    if (event.status !== 'pending_review') {
      return new Response(
        JSON.stringify({ error: 'Payment event already processed' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        },
      );
    }

    const now = new Date().toISOString();
    const updateData: any = {
      status,
      reviewed_by: user.id,
      reviewed_at: now,
      notes: notes || null,
    };

    if (status === 'verified') {
      updateData.verified_at = now;
    }

    // Update payment event
    const { error: updateError } = await supabaseClient
      .from('payment_events')
      .update(updateData)
      .eq('id', eventId);

    if (updateError) {
      console.error('Failed to update payment event:', updateError);
      throw updateError;
    }

    console.log('Payment event updated:', eventId);

    // If verified, activate subscription with validation
    if (status === 'verified') {
      const subscription = event.subscriptions;
      
      console.log('Activating subscription:', subscription.id);

      // Validate subscription amount matches plan
      const { data: plan } = await supabaseClient
        .from('plans')
        .select('amount_minor')
        .eq('id', subscription.id)
        .single();

      if (plan && plan.amount_minor !== subscription.amount * 100) {
        console.warn('Subscription amount mismatch detected', {
          subscriptionId: subscription.id,
          expected: plan.amount_minor,
          actual: subscription.amount * 100,
        });
      }

      // Update subscription to active
      const { error: subError } = await supabaseClient
        .from('subscriptions')
        .update({
          status: 'active',
          updated_at: now,
        })
        .eq('id', subscription.id);

      if (subError) {
        console.error('Failed to activate subscription:', subError);
        throw subError;
      }

      // Log activity
      await supabaseClient.from('activity_log').insert({
        actor: user.id,
        action: 'payment_verified',
        subject_type: 'subscription',
        subject_id: subscription.id,
        metadata: {
          payment_event_id: eventId,
          subscription_id: subscription.id,
          user_id: subscription.user_id,
          amount: subscription.amount,
          plan_name: subscription.plan_name,
        },
      });

      console.log('Subscription activated and logged:', subscription.id);
    } else {
      // Log rejection
      await supabaseClient.from('activity_log').insert({
        actor: user.id,
        action: 'payment_rejected',
        subject_type: 'payment_event',
        subject_id: eventId,
        metadata: {
          payment_event_id: eventId,
          notes: notes || 'No reason provided',
        },
      });

      console.log('Payment rejection logged:', eventId);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: status === 'verified' ? 'Payment verified and subscription activated' : 'Payment rejected',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    );
  } catch (error: any) {
    console.error('Error in verify-payment-event:', {
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });
    return new Response(
      JSON.stringify({ error: 'Failed to process payment verification' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    );
  }
});