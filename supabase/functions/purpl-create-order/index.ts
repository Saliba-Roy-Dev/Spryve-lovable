import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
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

    // Authenticate user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const { planId } = await req.json();

    if (!planId) {
      throw new Error('Missing planId');
    }

    console.log('Creating order for plan:', planId, 'user:', user.id);

    // Fetch plan details
    const { data: plan, error: planError } = await supabase
      .from('plans')
      .select('*')
      .eq('id', planId)
      .eq('is_active', true)
      .single();

    if (planError || !plan) {
      throw new Error('Plan not found or inactive');
    }

    // Generate unique order reference
    const orderId = `ord_${crypto.randomUUID().split('-')[0]}_${Date.now()}`;

    // Create pending payment record
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .insert({
        user_id: user.id,
        reference: orderId,
        method: 'CARD',
        amount: plan.amount_minor / 100, // Convert to major units
        currency: plan.currency,
        status: 'pending',
        metadata: {
          plan_id: planId,
          plan_slug: plan.slug,
          plan_name: plan.name,
          source: 'purpl',
        },
      })
      .select()
      .single();

    if (paymentError) {
      console.error('Failed to create payment:', paymentError);
      throw new Error(`Failed to create payment: ${paymentError.message}`);
    }

    console.log('Payment record created:', payment.id);

    // Fetch Purpl settings from database
    const { data: settingsData, error: settingsError } = await supabase
      .from('payment_integration_settings')
      .select('config')
      .eq('provider', 'purpl')
      .maybeSingle();

    if (settingsError) {
      console.error('Failed to fetch settings:', settingsError);
      throw new Error('Payment system not configured');
    }

    const config = settingsData?.config || {};
    const purplApiUrl = config.api_base_url || Deno.env.get('PURPL_API_URL') || 'https://api.purpl.example';
    const createOrderEndpoint = config.create_order_endpoint || '/v1/orders/create';
    const testMode = config.test_mode !== false;

    const purplApiKey = Deno.env.get('PURPL_API_KEY');

    if (!purplApiUrl || !purplApiKey) {
      throw new Error('Purpl API configuration missing');
    }

    console.log('Calling Purpl API:', purplApiUrl + createOrderEndpoint, 'test_mode:', testMode);

    // Fetch user profile for customer details
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', user.id)
      .single();

    // Create order with Purpl
    const purplPayload = {
      order_id: orderId,
      amount: plan.amount_minor,
      currency: plan.currency,
      customer: {
        id: user.id,
        email: profile?.email || user.email,
        name: profile?.full_name || user.email,
      },
      items: [
        {
          sku: plan.slug,
          name: plan.name,
          qty: 1,
          amount: plan.amount_minor,
        },
      ],
      metadata: {
        plan_id: planId,
        profile_id: user.id,
        test_mode: testMode,
      },
    };

    console.log('Purpl payload:', JSON.stringify(purplPayload, null, 2));

    const response = await fetch(`${purplApiUrl}${createOrderEndpoint}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${purplApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(purplPayload),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Purpl API error:', response.status, errorData);
      
      // Update payment status to failed
      await supabase
        .from('payments')
        .update({ status: 'failed', metadata: { ...payment.metadata, error: errorData } })
        .eq('id', payment.id);

      throw new Error(`Purpl API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log('Purpl response:', data);

    const checkoutUrl = data.checkout_url || data.url;

    if (!checkoutUrl) {
      throw new Error('No checkout URL received from Purpl');
    }

    // Update payment with session ID
    if (data.session_id || data.id) {
      await supabase
        .from('payments')
        .update({ 
          provider_session_id: data.session_id || data.id,
          metadata: { ...payment.metadata, purpl_response: data }
        })
        .eq('id', payment.id);
    }

    console.log('Order created successfully, checkout URL:', checkoutUrl);

    return new Response(
      JSON.stringify({ 
        success: true,
        checkoutUrl,
        orderId,
        paymentId: payment.id
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in purpl-create-order:', error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message 
      }),
      { 
        status: error.message === 'Unauthorized' ? 401 : 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
