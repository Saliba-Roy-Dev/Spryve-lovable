import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Allowed payment methods - whitelist approach
const ALLOWED_METHODS = ['OMT', 'WISH', 'BANK_TRANSFER', 'PURPL'];

// Validate input with strict constraints
function validatePaymentEventInput(data: any): { valid: boolean; error?: string } {
  const { subscription_id, method, evidence_url, payer_name, notes, payer_phone } = data;

  // Required fields
  if (!subscription_id || typeof subscription_id !== 'string') {
    return { valid: false, error: 'Valid subscription_id is required' };
  }

  // UUID format validation
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(subscription_id)) {
    return { valid: false, error: 'Invalid subscription_id format' };
  }

  // Method validation - whitelist only
  if (!method || !ALLOWED_METHODS.includes(method)) {
    return { valid: false, error: `Invalid payment method. Allowed: ${ALLOWED_METHODS.join(', ')}` };
  }

  // Evidence URL validation - must be from our storage
  if (evidence_url) {
    if (typeof evidence_url !== 'string' || evidence_url.length > 2000) {
      return { valid: false, error: 'Invalid evidence URL format' };
    }
    // Only allow URLs from our Supabase storage
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    if (supabaseUrl && !evidence_url.startsWith(supabaseUrl)) {
      return { valid: false, error: 'Evidence URL must be from application storage' };
    }
  }

  // Payer name validation
  if (payer_name) {
    if (typeof payer_name !== 'string' || payer_name.length > 200) {
      return { valid: false, error: 'Payer name must be 200 characters or less' };
    }
    // Basic XSS prevention - no HTML tags
    if (/<[^>]*>/g.test(payer_name)) {
      return { valid: false, error: 'Invalid characters in payer name' };
    }
  }

  // Phone validation - basic format
  if (payer_phone) {
    if (typeof payer_phone !== 'string') {
      return { valid: false, error: 'Invalid phone format' };
    }
    // Allow only digits, spaces, dashes, plus, and parentheses
    const phoneRegex = /^[\d\s\-+()]{5,25}$/;
    if (!phoneRegex.test(payer_phone)) {
      return { valid: false, error: 'Invalid phone number format' };
    }
  }

  // Notes validation
  if (notes) {
    if (typeof notes !== 'string' || notes.length > 1000) {
      return { valid: false, error: 'Notes must be 1000 characters or less' };
    }
    // Basic XSS prevention
    if (/<script|<iframe|javascript:/gi.test(notes)) {
      return { valid: false, error: 'Invalid characters in notes' };
    }
  }

  return { valid: true };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get and verify the authorization header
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

    // Verify the user is authenticated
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

    // Parse and validate request body
    const body = await req.json();
    const validation = validatePaymentEventInput(body);
    
    if (!validation.valid) {
      console.warn('Payment event validation failed:', {
        userId: user.id,
        error: validation.error,
        timestamp: new Date().toISOString(),
      });
      return new Response(
        JSON.stringify({ error: validation.error }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    const { subscription_id, method, evidence_url, payer_name, notes, payer_phone } = body;

    // Verify the subscription belongs to this user
    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('id, user_id, status')
      .eq('id', subscription_id)
      .single();

    if (subError || !subscription) {
      console.warn('Subscription not found:', {
        userId: user.id,
        subscriptionId: subscription_id,
        timestamp: new Date().toISOString(),
      });
      return new Response(
        JSON.stringify({ error: 'Subscription not found' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404,
        }
      );
    }

    // Critical: Verify ownership
    if (subscription.user_id !== user.id) {
      console.error('Subscription ownership mismatch:', {
        userId: user.id,
        subscriptionUserId: subscription.user_id,
        subscriptionId: subscription_id,
        timestamp: new Date().toISOString(),
      });
      return new Response(
        JSON.stringify({ error: 'Unauthorized access to subscription' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 403,
        }
      );
    }

    // Check for duplicate submissions (within last hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { data: recentEvents } = await supabase
      .from('payment_events')
      .select('id')
      .eq('subscription_id', subscription_id)
      .eq('user_id', user.id)
      .eq('method', method)
      .gte('created_at', oneHourAgo);

    if (recentEvents && recentEvents.length >= 3) {
      console.warn('Rate limit exceeded for payment events:', {
        userId: user.id,
        subscriptionId: subscription_id,
        recentCount: recentEvents.length,
        timestamp: new Date().toISOString(),
      });
      return new Response(
        JSON.stringify({ error: 'Too many payment submissions. Please wait before trying again.' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 429,
        }
      );
    }

    // Sanitize text inputs
    const sanitizedPayerName = payer_name?.trim().substring(0, 200) || null;
    const sanitizedNotes = notes?.trim().substring(0, 1000) || null;
    const sanitizedPhone = payer_phone?.replace(/[^\d\s\-+()]/g, '').substring(0, 25) || null;

    // Create the payment event with server-validated data
    const { data: paymentEvent, error: insertError } = await supabase
      .from('payment_events')
      .insert({
        subscription_id,
        user_id: user.id,
        method,
        status: 'pending_review',
        evidence_url: evidence_url || null,
        payer_name: sanitizedPayerName,
        payer_phone: sanitizedPhone,
        notes: sanitizedNotes,
      })
      .select('id')
      .single();

    if (insertError) {
      console.error('Failed to create payment event:', {
        userId: user.id,
        error: insertError.message,
        timestamp: new Date().toISOString(),
      });
      throw insertError;
    }

    console.log('Payment event created successfully:', {
      paymentEventId: paymentEvent.id,
      userId: user.id,
      method,
      timestamp: new Date().toISOString(),
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        id: paymentEvent.id,
        message: 'Payment event created successfully' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 201,
      }
    );

  } catch (error: any) {
    console.error('Error in create-payment-event:', {
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });
    return new Response(
      JSON.stringify({ error: 'Failed to create payment event' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
