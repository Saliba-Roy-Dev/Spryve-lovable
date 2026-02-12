import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const path = url.pathname;
  const method = req.method;

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    // GET /receipts/latest - Get latest receipt for user
    if (method === 'GET' && path.endsWith('/receipts/latest')) {
      const authHeader = req.headers.get('Authorization');
      if (!authHeader) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const token = authHeader.replace('Bearer ', '');
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);
      
      if (authError || !user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: receipt, error } = await supabase
        .from('receipts')
        .select('*')
        .eq('user_id', user.id)
        .order('paid_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Error fetching latest receipt:', error);
        return new Response(JSON.stringify({ error: 'Failed to fetch receipt' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (!receipt) {
        return new Response(JSON.stringify({ ok: true, data: null }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ ok: true, data: receipt }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // GET /receipts/:id - Get receipt by ID
    if (method === 'GET' && path.includes('/receipts/')) {
      const authHeader = req.headers.get('Authorization');
      if (!authHeader) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const token = authHeader.replace('Bearer ', '');
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);
      
      if (authError || !user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const receiptId = path.split('/receipts/')[1];
      
      const { data: receipt, error } = await supabase
        .from('receipts')
        .select('*')
        .eq('id', receiptId)
        .eq('user_id', user.id)
        .single();

      if (error || !receipt) {
        return new Response(JSON.stringify({ error: 'Receipt not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ ok: true, data: receipt }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /receipts - Create receipt (server-only, requires service role)
    if (method === 'POST' && path.endsWith('/receipts')) {
      // Verify service role authentication with exact comparison
      const authHeader = req.headers.get('Authorization');
      const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
      
      if (!authHeader || !serviceRoleKey || authHeader !== `Bearer ${serviceRoleKey}`) {
        console.error('Unauthorized receipt creation attempt');
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const body = await req.json();
      
      const { data: receipt, error } = await supabase
        .from('receipts')
        .insert({
          user_id: body.user_id,
          provider: body.provider,
          provider_txn_id: body.provider_txn_id,
          plan_name: body.plan_name,
          interval: body.interval,
          amount_cents: body.amount_cents,
          currency: body.currency,
          paid_at: body.paid_at || new Date().toISOString(),
          period_start: body.period_start,
          period_end: body.period_end,
          payment_last4: body.payment_last4,
          payment_brand: body.payment_brand,
          extra: body.extra,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating receipt:', error);
        return new Response(JSON.stringify({ error: error.message }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      console.log('Receipt created successfully:', receipt.id);
      return new Response(JSON.stringify({ ok: true, id: receipt.id }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /receipts/email - Email receipt to user
    if (method === 'POST' && path.includes('/receipts/email')) {
      const authHeader = req.headers.get('Authorization');
      if (!authHeader) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const token = authHeader.replace('Bearer ', '');
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);
      
      if (authError || !user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const receiptId = url.searchParams.get('id');
      if (!receiptId) {
        return new Response(JSON.stringify({ error: 'Receipt ID required' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: receipt, error } = await supabase
        .from('receipts')
        .select('*')
        .eq('id', receiptId)
        .eq('user_id', user.id)
        .single();

      if (error || !receipt) {
        return new Response(JSON.stringify({ error: 'Receipt not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Format money
      const formatMoney = (cents: number, currency: string) => {
        try {
          return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency.toUpperCase(),
          }).format(cents / 100);
        } catch {
          return `${(cents / 100).toFixed(2)} ${currency}`;
        }
      };

      // Format date
      const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
      };

      const formatDateTime = (date: string) => {
        return new Date(date).toLocaleString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      };

      // Build email HTML
      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Payment Receipt</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; }
            .header h1 { margin: 0; font-size: 24px; }
            .content { background: #f9fafb; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px; padding: 30px; }
            .receipt-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e5e7eb; }
            .receipt-row:last-child { border-bottom: none; }
            .receipt-label { color: #6b7280; font-size: 14px; }
            .receipt-value { font-weight: 600; color: #111827; font-size: 14px; text-align: right; }
            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Payment Receipt</h1>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">Thank you for your subscription!</p>
          </div>
          <div class="content">
            <div class="receipt-row">
              <span class="receipt-label">Receipt No.</span>
              <span class="receipt-value">${receipt.id}</span>
            </div>
            <div class="receipt-row">
              <span class="receipt-label">Transaction</span>
              <span class="receipt-value">${receipt.provider_txn_id}</span>
            </div>
            <div class="receipt-row">
              <span class="receipt-label">Plan</span>
              <span class="receipt-value">${receipt.plan_name}${receipt.interval ? ` (${receipt.interval})` : ''}</span>
            </div>
            <div class="receipt-row">
              <span class="receipt-label">Amount</span>
              <span class="receipt-value">${formatMoney(receipt.amount_cents, receipt.currency)}</span>
            </div>
            <div class="receipt-row">
              <span class="receipt-label">Paid at</span>
              <span class="receipt-value">${formatDateTime(receipt.paid_at)}</span>
            </div>
            ${receipt.period_start && receipt.period_end ? `
            <div class="receipt-row">
              <span class="receipt-label">Billing period</span>
              <span class="receipt-value">${formatDate(receipt.period_start)} → ${formatDate(receipt.period_end)}</span>
            </div>
            ` : ''}
            ${receipt.payment_brand || receipt.payment_last4 ? `
            <div class="receipt-row">
              <span class="receipt-label">Payment method</span>
              <span class="receipt-value">${[receipt.payment_brand, receipt.payment_last4 && `•••• ${receipt.payment_last4}`].filter(Boolean).join(' ')}</span>
            </div>
            ` : ''}
            <div class="receipt-row">
              <span class="receipt-label">Provider</span>
              <span class="receipt-value">${receipt.provider}</span>
            </div>
          </div>
          <div class="footer">
            <p>This is an automated receipt from Ignitia Global.</p>
            <p>If you have any questions, please contact us at info@ignitiaglobal.com</p>
          </div>
        </body>
        </html>
      `;

      // Send email via Resend
      const resendApiKey = Deno.env.get('RESEND_API_KEY');
      const fromEmail = Deno.env.get('RESEND_FROM') || 'Ignitia Global <info@ignitiaglobal.com>';
      
      const emailResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [user.email],
          subject: `Payment Receipt - ${receipt.plan_name}`,
          html: emailHtml,
        }),
      });

      if (!emailResponse.ok) {
        const errorText = await emailResponse.text();
        console.error('Error sending email:', errorText);
        return new Response(JSON.stringify({ error: 'Failed to send email' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ ok: true, message: 'Email sent' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
