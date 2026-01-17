import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const FROM_EMAIL = Deno.env.get("RESEND_FROM") || "Ignitia <info@ignitiaglobal.com>";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NewsletterRequest {
  subject: string;
  content: string;
  subscribers: string[];
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { 
      status: 405, 
      headers: corsHeaders 
    });
  }

  try {
    const { subject, content, subscribers }: NewsletterRequest = await req.json();

    // Validate input
    if (!subject || !content || !subscribers || subscribers.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: subject, content, and subscribers' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log(`Sending newsletter to ${subscribers.length} subscriber(s)`);
    console.log(`Subject: ${subject}`);

    // Send emails in batches to avoid rate limits
    const batchSize = 50;
    const results = [];
    const errors = [];

    for (let i = 0; i < subscribers.length; i += batchSize) {
      const batch = subscribers.slice(i, i + batchSize);
      
      try {
        // Create HTML email with proper styling
        const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      text-align: center;
      padding: 20px 0;
      border-bottom: 2px solid #6366f1;
      margin-bottom: 30px;
    }
    .header h1 {
      margin: 0;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      font-size: 32px;
    }
    .content {
      padding: 20px 0;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      font-size: 12px;
      color: #6b7280;
    }
    .footer a {
      color: #6366f1;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Ignitia</h1>
  </div>
  <div class="content">
    ${content}
  </div>
  <div class="footer">
    <p>
      You're receiving this email because you subscribed to Ignitia's newsletter.<br>
      <a href="https://ignitiaglobal.com/newsletter">Manage your subscription</a>
    </p>
    <p>© ${new Date().getFullYear()} Ignitia. All rights reserved.</p>
  </div>
</body>
</html>
        `;

        // Send to batch
        for (const email of batch) {
          try {
            const emailResponse = await resend.emails.send({
              from: FROM_EMAIL,
              to: [email],
              subject: subject,
              html: htmlContent,
            });

            results.push({ email, success: true, id: (emailResponse as any).id });
            console.log(`✓ Sent to ${email}`);
          } catch (emailError: any) {
            console.error(`✗ Failed to send to ${email}:`, emailError.message);
            errors.push({ email, error: emailError.message });
          }
        }

        // Add a small delay between batches to avoid rate limits
        if (i + batchSize < subscribers.length) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (batchError: any) {
        console.error(`Batch error:`, batchError);
        errors.push({ batch: i, error: batchError.message });
      }
    }

    const successCount = results.filter(r => r.success).length;
    console.log(`Newsletter sent: ${successCount}/${subscribers.length} successful`);

    return new Response(
      JSON.stringify({ 
        success: true,
        sent: successCount,
        total: subscribers.length,
        errors: errors.length > 0 ? errors : undefined
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error: any) {
    console.error('Newsletter function error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
