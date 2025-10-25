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
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get user from auth header
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('No authorization header')
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      throw new Error('Unauthorized')
    }

    const payload: PaymentRequest = await req.json()
    console.log('Processing credit card payment for user:', user.id)

    // Validate required fields
    if (!payload.cardholderName || !payload.cardNumber || !payload.expMonth || 
        !payload.expYear || !payload.cvv || !payload.subscriptionId) {
      throw new Error('Missing required payment fields')
    }

    // Basic card validation (mock)
    const cardNumber = payload.cardNumber.replace(/\s/g, '')
    if (cardNumber.length < 13 || cardNumber.length > 19) {
      throw new Error('Invalid card number')
    }

    // Simulate payment processing (always succeeds for now)
    console.log('Simulating payment processing...')
    
    // Create payment event record
    const { data: paymentEvent, error: paymentError } = await supabase
      .from('payment_events')
      .insert({
        subscription_id: payload.subscriptionId,
        user_id: user.id,
        method: 'CREDIT_CARD',
        status: 'verified',
        verified_at: new Date().toISOString(),
        payer_name: payload.cardholderName,
        notes: `Card ending in ${cardNumber.slice(-4)}`
      })
      .select()
      .single()

    if (paymentError) {
      console.error('Error creating payment event:', paymentError)
      throw new Error('Failed to record payment')
    }

    console.log('Payment event created:', paymentEvent)

    // Update subscription status to active
    const { error: subscriptionError } = await supabase
      .from('subscriptions')
      .update({ 
        status: 'active',
        payment_method: 'CREDIT_CARD',
        updated_at: new Date().toISOString()
      })
      .eq('id', payload.subscriptionId)

    if (subscriptionError) {
      console.error('Error updating subscription:', subscriptionError)
      throw new Error('Failed to activate subscription')
    }

    console.log('Subscription activated successfully')

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Payment processed successfully',
        paymentId: paymentEvent.id
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Credit card payment error:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: error.message || 'Payment processing failed' 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})
