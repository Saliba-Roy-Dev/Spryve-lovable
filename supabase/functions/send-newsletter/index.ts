import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";
import DOMPurify from "https://esm.sh/isomorphic-dompurify@2.16.0";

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
    // ========== AUTHENTICATION CHECK ==========
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      console.error('Missing or invalid authorization header');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    // Create client with user's token for auth validation
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Verify the token and get user
    const { data: { user }, error: userError } = await supabaseAuth.auth.getUser();
    
    if (userError || !user) {
      console.error('Invalid or expired token:', userError?.message);
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userId = user.id;

    // ========== ADMIN AUTHORIZATION CHECK ==========
    // Use service role client for admin check to bypass RLS
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    
    const { data: adminData, error: adminError } = await supabaseAdmin
      .from('admin_users')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();

    if (adminError) {
      console.error('Error checking admin status:', adminError.message);
      return new Response(
        JSON.stringify({ error: 'Authorization check failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Only super_admin and editor can send newsletters
    if (!adminData || !['super_admin', 'editor'].includes(adminData.role)) {
      console.error('User is not authorized to send newsletters:', userId);
      return new Response(
        JSON.stringify({ error: 'Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Newsletter send authorized for user ${userId} with role ${adminData.role}`);

    // ========== RATE LIMITING ==========
    const { data: rateLimitOk, error: rateLimitError } = await supabaseAdmin.rpc(
      'check_rate_limit',
      { 
        p_key: `newsletter_send:${userId}`,
        p_max_requests: 10,  // Max 10 newsletter sends
        p_window_seconds: 3600  // Per hour
      }
    );

    if (rateLimitError) {
      console.error('Rate limit check error:', rateLimitError.message);
      // Continue anyway if rate limit check fails, but log it
    } else if (!rateLimitOk) {
      console.error('Rate limit exceeded for user:', userId);
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ========== INPUT VALIDATION ==========
    const { subject, content, subscribers }: NewsletterRequest = await req.json();

    // Validate input
    if (!subject || typeof subject !== 'string' || subject.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid subject: must be a non-empty string' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid content: must be a non-empty string' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!subscribers || !Array.isArray(subscribers) || subscribers.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid subscribers: must be a non-empty array' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate email format for all subscribers
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = subscribers.filter(email => 
      typeof email !== 'string' || !emailRegex.test(email)
    );
    
    if (invalidEmails.length > 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid email addresses in subscribers list' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Limit subscriber count per request
    if (subscribers.length > 1000) {
      return new Response(
        JSON.stringify({ error: 'Too many subscribers. Maximum 1000 per request.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Sanitize subject (prevent header injection)
    const sanitizedSubject = subject.replace(/[\r\n]/g, '').substring(0, 200);

    // Sanitize HTML content server-side to prevent XSS in emails
    const sanitizedContent = DOMPurify.sanitize(content, {
      ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'em', 'b', 'i', 'br', 'a', 'img', 'blockquote', 'span', 'div', 'table', 'tr', 'td', 'th', 'thead', 'tbody'],
      ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'width', 'height', 'style', 'class'],
    });

    console.log(`Sending newsletter to ${subscribers.length} subscriber(s)`);
    console.log(`Subject: ${sanitizedSubject}`);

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
  <title>${sanitizedSubject}</title>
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
    ${sanitizedContent}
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
              subject: sanitizedSubject,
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
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
