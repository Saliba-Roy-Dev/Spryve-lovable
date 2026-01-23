import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get the authorization header
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401,
        }
      );
    }

    // Verify the user is authenticated and is admin
    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication token' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401,
        }
      );
    }

    // Check if user is admin using the canonical admin_users table
    const { data: adminData, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id, role')
      .eq('user_id', user.id)
      .maybeSingle();

    if (adminError || !adminData) {
      console.error('Non-admin user attempted payment verification:', user.id);
      return new Response(
        JSON.stringify({ error: 'Unauthorized: Admin access required' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 403,
        }
      );
    }

    const { eventId, status, notes } = await req.json();

    if (!eventId || !status || !['verified', 'rejected'].includes(status)) {
      return new Response(
        JSON.stringify({ error: 'Invalid request: eventId and valid status required' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    console.log(`Admin ${user.id} reviewing payment event ${eventId} with status ${status}`);

    // Get the payment event
    const { data: event, error: eventError } = await supabase
      .from('payment_events')
      .select('*, subscriptions(id, plan_name, amount, user_id)')
      .eq('id', eventId)
      .single();

    if (eventError || !event) {
      console.error('Payment event not found:', eventId);
      return new Response(
        JSON.stringify({ error: 'Payment event not found' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404,
        }
      );
    }

    // Update payment event
    const updateData: any = {
      status,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      notes: notes || null,
    };

    if (status === 'verified') {
      updateData.verified_at = new Date().toISOString();
    }

    const { error: updateError } = await supabase
      .from('payment_events')
      .update(updateData)
      .eq('id', eventId);

    if (updateError) {
      console.error('Failed to update payment event:', updateError);
      throw updateError;
    }

    // If verified, activate subscription with proper validation
    if (status === 'verified' && event.subscriptions) {
      const subscription = Array.isArray(event.subscriptions) 
        ? event.subscriptions[0] 
        : event.subscriptions;

      console.log(`Activating subscription ${subscription.id}`);

      // Log subscription activation
      await supabase
        .from('activity_log')
        .insert({
          actor: user.id,
          action: 'subscription_activated',
          subject_type: 'subscription',
          subject_id: subscription.id,
          metadata: {
            payment_event_id: eventId,
            method: event.method,
            amount: subscription.amount,
            plan_name: subscription.plan_name,
          },
        });

      // Activate subscription
      const { error: subError } = await supabase
        .from('subscriptions')
        .update({ 
          status: 'active',
          updated_at: new Date().toISOString(),
        })
        .eq('id', subscription.id);

      if (subError) {
        console.error('Failed to activate subscription:', subError);
        throw subError;
      }

      console.log('Subscription activated successfully');
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: status === 'verified' ? 'Payment verified and subscription activated' : 'Payment rejected',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error('Error in verify-payment:', {
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });
    return new Response(
      JSON.stringify({ error: 'Payment verification failed' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});