import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function generateReceiptNumber(): string {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase()
  return `IGN-${dateStr}-${randomPart}`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders, status: 200 })
  }

  try {
    console.log('Create receipt request received')
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { reference } = await req.json()
    
    if (!reference) {
      return new Response(
        JSON.stringify({ success: false, message: 'Reference is required' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    console.log('Looking up payment with reference:', reference)

    // Find succeeded payment by reference
    const { data: payment, error: paymentError } = await supabase
      .from('payment_events')
      .select('*, subscriptions(*)')
      .eq('provider_payment_id', reference)
      .eq('status', 'succeeded')
      .single()

    if (paymentError || !payment) {
      console.error('Payment not found or not succeeded:', paymentError)
      return new Response(
        JSON.stringify({ success: false, message: 'Payment not found or not succeeded' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404 }
      )
    }

    console.log('Payment found:', payment.id)

    // Check if receipt already exists
    const { data: existingReceipt } = await supabase
      .from('payment_receipts')
      .select('receipt_number')
      .eq('payment_id', payment.id)
      .maybeSingle()

    if (existingReceipt) {
      console.log('Receipt already exists:', existingReceipt.receipt_number)
      return new Response(
        JSON.stringify({ 
          success: true, 
          receiptNumber: existingReceipt.receipt_number,
          exists: true
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      )
    }

    // Get user profile for billing info
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', payment.user_id)
      .single()

    // Get subscription details
    const subscription = Array.isArray(payment.subscriptions) 
      ? payment.subscriptions[0] 
      : payment.subscriptions

    // Generate receipt number
    const receiptNumber = generateReceiptNumber()
    console.log('Generated receipt number:', receiptNumber)

    // Create snapshot with all payment details
    const snapshot = {
      amount: subscription?.amount || 0,
      currency: 'USD',
      method: payment.method,
      reference: payment.provider_payment_id || payment.id,
      provider_payment_id: payment.provider_payment_id,
      payer_name: payment.payer_name || profile?.full_name || 'N/A',
      billing_email: subscription?.billing_email || profile?.email || 'N/A',
      billing_name: subscription?.billing_full_name || profile?.full_name || 'N/A',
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
        amount: subscription?.amount || 0
      }],
      payment_date: payment.verified_at || payment.created_at,
      notes: payment.notes
    }

    // Create receipt
    const { data: receipt, error: receiptError } = await supabase
      .from('payment_receipts')
      .insert({
        receipt_number: receiptNumber,
        payment_id: payment.id,
        user_id: payment.user_id,
        snapshot
      })
      .select()
      .single()

    if (receiptError) {
      console.error('Error creating receipt:', receiptError)
      return new Response(
        JSON.stringify({ success: false, message: 'Failed to create receipt' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    console.log('Receipt created successfully:', receipt.receipt_number)

    return new Response(
      JSON.stringify({ 
        success: true, 
        receiptNumber: receipt.receipt_number,
        exists: false
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )

  } catch (error: any) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ success: false, message: error?.message || 'Internal server error' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
