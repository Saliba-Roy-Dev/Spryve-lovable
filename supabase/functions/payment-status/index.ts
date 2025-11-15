import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const orderId = url.searchParams.get('orderId');

    if (!orderId) {
      return new Response(
        JSON.stringify({ error: 'orderId parameter is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get the authorization header
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify the user is authenticated
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(
      authHeader.replace('Bearer ', '')
    );
    
    if (authError || !user) {
      console.error('Auth error:', authError);
      return new Response(
        JSON.stringify({ error: 'Invalid authentication token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch payment
    const { data: payment, error: paymentError } = await supabaseClient
      .from('payments_purpl')
      .select('*')
      .eq('order_id', orderId)
      .single();

    if (paymentError) {
      console.error('Payment fetch error:', paymentError);
      return new Response(
        JSON.stringify({ error: 'Payment not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch receipt if payment is paid
    let receipt = null;
    if (payment.status === 'paid') {
      const { data: receiptData } = await supabaseClient
        .from('receipts_purpl')
        .select('*')
        .eq('payment_id', payment.id)
        .maybeSingle();

      if (receiptData) {
        receipt = {
          receipt_no: receiptData.receipt_no,
          issued_at: receiptData.issued_at,
          line_description: receiptData.line_description,
          amount_cents: receiptData.amount_cents,
          currency: receiptData.currency,
          billing_name: receiptData.billing_name,
          billing_email: receiptData.billing_email
        };
      }
    }

    return new Response(
      JSON.stringify({
        status: payment.status,
        paid_at: payment.paid_at,
        amount_cents: payment.amount_cents,
        currency: payment.currency,
        plan_key: payment.plan_key,
        receipt
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error in payment-status:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
