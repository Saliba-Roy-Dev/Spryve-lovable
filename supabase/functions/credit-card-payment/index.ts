import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface PaymentRequest {
  cardholderName: string
  cardNumber: string
  expMonth: string
  expYear: string
  cvv: string
  amount: number
  currency: string
  subscriptionId: string
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { 
      headers: corsHeaders,
      status: 200
    })
  }

  try {
    console.log('Credit card payment request received')
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get user from auth header
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      console.error('No authorization header provided')
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Authentication required' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401 
        }
      )
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      console.error('Authentication failed:', authError)
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Invalid authentication token' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401 
        }
      )
    }

    // Parse and validate request body
    let payload: PaymentRequest
    try {
      payload = await req.json()
    } catch (e) {
      console.error('Invalid JSON in request body:', e)
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Invalid request format' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      )
    }

    console.log('Processing credit card payment for user:', user.id)

    // Validate required fields
    if (!payload.cardholderName?.trim()) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Cardholder name is required' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 422 
        }
      )
    }

    if (!payload.cardNumber || !payload.expMonth || !payload.expYear || !payload.cvv) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Card details are incomplete' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 422 
        }
      )
    }

    if (!payload.subscriptionId) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Subscription ID is required' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 422 
        }
      )
    }

    // Basic card validation (mock)
    const cardNumber = payload.cardNumber.replace(/\s/g, '')
    if (cardNumber.length < 13 || cardNumber.length > 19 || !/^\d+$/.test(cardNumber)) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Invalid card number format' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 422 
        }
      )
    }

    // Validate expiration date
    const expMonthNum = parseInt(payload.expMonth)
    const expYearNum = parseInt(payload.expYear)
    if (isNaN(expMonthNum) || expMonthNum < 1 || expMonthNum > 12) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Invalid expiration month' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 422 
        }
      )
    }

    if (isNaN(expYearNum) || expYearNum < 0 || expYearNum > 99) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Invalid expiration year' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 422 
        }
      )
    }

    // Simulate payment processing (always succeeds for now)
    console.log('Simulating payment processing...')
    console.log(`Amount: ${payload.amount} ${payload.currency}`)
    console.log(`Card: ending in ${cardNumber.slice(-4)}`)
    
    // Create payment event record
    const { data: paymentEvent, error: paymentError } = await supabase
      .from('payment_events')
      .insert({
        subscription_id: payload.subscriptionId,
        user_id: user.id,
        method: 'card',
        status: 'succeeded',
        verified_at: new Date().toISOString(),
        payer_name: payload.cardholderName,
        notes: `Card ending in ${cardNumber.slice(-4)} - Amount: ${payload.amount} ${payload.currency}`
      })
      .select()
      .single()

    if (paymentError) {
      console.error('Error creating payment event:', paymentError)
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Failed to record payment. Please contact support.' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500 
        }
      )
    }

    console.log('Payment event created:', paymentEvent.id)

    // Create receipt
    const receiptNumber = `IGN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
    
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('id', payload.subscriptionId)
      .single()

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', user.id)
      .single()

    const snapshot = {
      amount: payload.amount,
      currency: payload.currency,
      method: 'card',
      reference: paymentEvent.id,
      provider_payment_id: paymentEvent.id,
      payer_name: payload.cardholderName,
      billing_email: subscription?.billing_email || profile?.email || user.email,
      billing_name: subscription?.billing_full_name || payload.cardholderName,
      billing_company: subscription?.billing_company,
      billing_country: subscription?.billing_country,
      billing_city: subscription?.billing_city,
      billing_address: [
        subscription?.billing_address_line1,
        subscription?.billing_address_line2
      ].filter(Boolean).join(', '),
      line_items: [{
        name: subscription?.plan_name || 'Ignitia Subscription',
        description: `${subscription?.interval || 'Monthly'} subscription`,
        amount: payload.amount
      }],
      payment_date: paymentEvent.verified_at,
      notes: `Card ending in ${cardNumber.slice(-4)}`
    }

    await supabase
      .from('payment_receipts')
      .insert({
        receipt_number: receiptNumber,
        payment_id: paymentEvent.id,
        user_id: user.id,
        snapshot
      })

    console.log('Receipt created:', receiptNumber)

    // Update subscription status to active
    const { error: subscriptionError } = await supabase
      .from('subscriptions')
      .update({ 
        status: 'active',
        payment_method: 'card',
        updated_at: new Date().toISOString()
      })
      .eq('id', payload.subscriptionId)

    if (subscriptionError) {
      console.error('Error updating subscription:', subscriptionError)
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Payment recorded but failed to activate subscription. Please contact support.' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500 
        }
      )
    }

    console.log('Subscription activated successfully for user:', user.id)

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Payment processed successfully',
        paymentId: paymentEvent.id,
        receiptNumber
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error: any) {
    console.error('Unexpected error in credit card payment:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: error?.message || 'An unexpected error occurred. Please try again.' 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})
