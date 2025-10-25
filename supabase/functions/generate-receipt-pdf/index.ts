import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function generateReceiptHTML(receipt: any, snapshot: any): string {
  const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Receipt ${receipt.receipt_number}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
      line-height: 1.6;
      color: #1a1a1a;
      padding: 40px;
      max-width: 800px;
      margin: 0 auto;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 2px solid #4f46e5;
    }
    .logo {
      font-size: 32px;
      font-weight: bold;
      color: #4f46e5;
    }
    .receipt-title {
      font-size: 24px;
      color: #6b7280;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin-bottom: 40px;
    }
    .info-section h3 {
      font-size: 12px;
      text-transform: uppercase;
      color: #6b7280;
      margin-bottom: 10px;
      letter-spacing: 0.5px;
    }
    .info-section p {
      margin: 4px 0;
      color: #1a1a1a;
    }
    .payment-details {
      background: #f9fafb;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 30px;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #e5e7eb;
    }
    .detail-row:last-child {
      border-bottom: none;
    }
    .detail-label {
      color: #6b7280;
      font-weight: 500;
    }
    .detail-value {
      color: #1a1a1a;
      font-weight: 600;
    }
    .line-items {
      margin-bottom: 30px;
    }
    .line-items table {
      width: 100%;
      border-collapse: collapse;
    }
    .line-items th {
      background: #4f46e5;
      color: white;
      padding: 12px;
      text-align: left;
      font-weight: 600;
    }
    .line-items td {
      padding: 12px;
      border-bottom: 1px solid #e5e7eb;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 15px;
      background: #f9fafb;
      border-radius: 8px;
      font-size: 20px;
      font-weight: bold;
      margin-bottom: 40px;
    }
    .footer {
      text-align: center;
      color: #6b7280;
      font-size: 14px;
      padding-top: 30px;
      border-top: 1px solid #e5e7eb;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">Ignitia</div>
    <div class="receipt-title">RECEIPT</div>
  </div>

  <div class="info-grid">
    <div class="info-section">
      <h3>Receipt Details</h3>
      <p><strong>Receipt Number:</strong> ${receipt.receipt_number}</p>
      <p><strong>Issue Date:</strong> ${formatDate(receipt.issued_at)}</p>
      <p><strong>Payment Date:</strong> ${formatDate(snapshot.payment_date)}</p>
    </div>
    <div class="info-section">
      <h3>Billed To</h3>
      <p><strong>${snapshot.billing_name}</strong></p>
      ${snapshot.billing_company ? `<p>${snapshot.billing_company}</p>` : ''}
      ${snapshot.billing_address ? `<p>${snapshot.billing_address}</p>` : ''}
      ${snapshot.billing_city && snapshot.billing_country ? `<p>${snapshot.billing_city}, ${snapshot.billing_country}</p>` : ''}
      <p>${snapshot.billing_email}</p>
    </div>
  </div>

  <div class="payment-details">
    <h3 style="margin-bottom: 15px; color: #1a1a1a;">Payment Details</h3>
    <div class="detail-row">
      <span class="detail-label">Payment Method</span>
      <span class="detail-value">${snapshot.method === 'card' ? 'Credit Card' : snapshot.method.toUpperCase()}</span>
    </div>
    ${snapshot.reference ? `
    <div class="detail-row">
      <span class="detail-label">Reference</span>
      <span class="detail-value">${snapshot.reference}</span>
    </div>
    ` : ''}
    ${snapshot.provider_payment_id ? `
    <div class="detail-row">
      <span class="detail-label">Transaction ID</span>
      <span class="detail-value">${snapshot.provider_payment_id}</span>
    </div>
    ` : ''}
    <div class="detail-row">
      <span class="detail-label">Currency</span>
      <span class="detail-value">${snapshot.currency}</span>
    </div>
  </div>

  <div class="line-items">
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th style="text-align: right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${snapshot.line_items.map((item: any) => `
          <tr>
            <td>
              <div style="font-weight: 600;">${item.name}</div>
              ${item.description ? `<div style="color: #6b7280; font-size: 14px;">${item.description}</div>` : ''}
            </td>
            <td style="text-align: right; font-weight: 600;">${formatCurrency(item.amount)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <div class="total-row">
    <span>Total Amount</span>
    <span>${formatCurrency(snapshot.amount)}</span>
  </div>

  ${snapshot.notes ? `
    <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin-bottom: 30px;">
      <h3 style="margin-bottom: 10px; font-size: 14px; color: #6b7280;">Notes</h3>
      <p style="color: #1a1a1a;">${snapshot.notes}</p>
    </div>
  ` : ''}

  <div class="footer">
    <p>Thank you for your purchase!</p>
    <p style="margin-top: 10px;">This is an official receipt from Ignitia</p>
  </div>
</body>
</html>
  `
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders, status: 200 })
  }

  try {
    const url = new URL(req.url)
    const receiptNumber = url.searchParams.get('receipt')
    
    if (!receiptNumber) {
      return new Response('Receipt number required', { status: 400 })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get user from auth header (if provided)
    const authHeader = req.headers.get('Authorization')
    let userId: string | null = null
    
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '')
      const { data: { user } } = await supabase.auth.getUser(token)
      userId = user?.id || null
    }

    console.log('Fetching receipt:', receiptNumber)

    // Fetch receipt
    const { data: receipt, error } = await supabase
      .from('payment_receipts')
      .select('*')
      .eq('receipt_number', receiptNumber)
      .single()

    if (error || !receipt) {
      console.error('Receipt not found:', error)
      return new Response('Receipt not found', { status: 404 })
    }

    // Check access (admin or owner)
    if (userId) {
      const { data: isAdmin } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .eq('role', 'admin')
        .maybeSingle()

      if (!isAdmin && receipt.user_id !== userId) {
        return new Response('Access denied', { status: 403 })
      }
    } else if (!userId) {
      return new Response('Authentication required', { status: 401 })
    }

    console.log('Generating PDF for receipt:', receiptNumber)

    // Generate HTML
    const html = generateReceiptHTML(receipt, receipt.snapshot)

    // For now, return HTML (PDF generation would require puppeteer or similar)
    // In production, you'd use puppeteer-core or @react-pdf/renderer
    return new Response(html, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/html',
        'Content-Disposition': `inline; filename="Ignitia-Receipt-${receiptNumber}.html"`
      }
    })

  } catch (error: any) {
    console.error('Error generating receipt:', error)
    return new Response(error?.message || 'Internal server error', { status: 500 })
  }
})
