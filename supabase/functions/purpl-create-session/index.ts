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
    const { amount, currency, reference, customerEmail, userId } = await req.json();

    console.log('Creating Purpl checkout session:', { amount, currency, reference, customerEmail });

    // Initialize Supabase client to read settings
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch Purpl settings from database
    const { data: settingsData, error: settingsError } = await supabase
      .from('payment_integration_settings')
      .select('config')
      .eq('provider', 'purpl')
      .maybeSingle();

    let purplApiUrl = Deno.env.get('PURPL_API_URL') || 'https://api.purpl.example';
    let checkoutEndpoint = '/checkout/session';
    let successPath = '/payment-callback';
    let cancelPath = '/payment-callback';

    // Use DB settings if available, otherwise fall back to env vars
    if (settingsData?.config) {
      const config = settingsData.config;
      purplApiUrl = config.api_base_url || purplApiUrl;
      checkoutEndpoint = config.checkout_session_endpoint || checkoutEndpoint;
      successPath = config.public_success_path || successPath;
      cancelPath = config.public_cancel_path || cancelPath;
      console.log('Using Purpl settings from database (test mode:', config.test_mode, ')');
    } else {
      console.log('Using fallback Purpl settings from environment variables');
    }

    const purplApiKey = Deno.env.get('PURPL_API_KEY');
    const appUrl = Deno.env.get('SUPABASE_URL') || 'https://jkiwobwsygxsgsywwcuf.supabase.co';

    if (!purplApiUrl || !purplApiKey) {
      throw new Error('Missing Purpl API configuration');
    }

    const successUrl = `${appUrl}${successPath}?status=success&ref=${reference}`;
    const cancelUrl = `${appUrl}${cancelPath}?status=cancel&ref=${reference}`;

    // Generate placeholder values for verification system (to be implemented)
    const nonce = crypto.randomUUID();
    const secretMessage = `PLACEHOLDER_SECRET_${Date.now()}`;

    const response = await fetch(`${purplApiUrl}${checkoutEndpoint}`, {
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
