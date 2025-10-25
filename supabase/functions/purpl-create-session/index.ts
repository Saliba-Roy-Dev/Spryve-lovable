import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { amount, currency, reference, customerEmail, userId } = await req.json();

    console.log('Creating Purpl checkout session:', { amount, currency, reference, customerEmail });

    const purplApiUrl = Deno.env.get('PURPL_API_URL');
    const purplApiKey = Deno.env.get('PURPL_API_KEY');
    const appUrl = 'https://jkiwobwsygxsgsywwcuf.supabase.co';

    if (!purplApiUrl || !purplApiKey) {
      throw new Error('Missing Purpl API configuration');
    }

    const successUrl = `${appUrl}/payment-callback?status=success&ref=${reference}`;
    const cancelUrl = `${appUrl}/payment-callback?status=cancel&ref=${reference}`;

    // Generate placeholder values for verification system (to be implemented)
    const nonce = crypto.randomUUID();
    const secretMessage = `PLACEHOLDER_SECRET_${Date.now()}`;

    const response = await fetch(`${purplApiUrl}/checkout/session`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${purplApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency,
        reference,
        customer: {
          email: customerEmail,
        },
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          profile_id: userId,
          reference,
          secret_message: secretMessage,
          nonce,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Purpl API error:', errorData);
      return new Response(
        JSON.stringify({ error: 'Failed to create checkout session', details: errorData }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    console.log('Checkout session created successfully');

    return new Response(
      JSON.stringify({ checkoutUrl: data.checkout_url || data.url }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in purpl-create-session:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
