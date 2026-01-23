import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL") || "admin@ignitiaglobal.com";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PaymentPendingRequest {
  payment_id: string;
  user_id?: string;
  amount?: number;
  currency?: string;
  method?: string;
  plan_name?: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("[notify-admin-pending-payment] Processing request...");

    const body: PaymentPendingRequest = await req.json();
    const { payment_id, user_id, amount, currency, method, plan_name } = body;

    if (!payment_id) {
      return new Response(
        JSON.stringify({ error: "Missing payment_id" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create Supabase client with service role
    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

    // Check if we've already notified for this payment (idempotency)
    const { data: existingNotif } = await supabase
      .from('notifications')
      .select('id')
      .eq('link', `/admin/pending-payments?payment=${payment_id}`)
      .maybeSingle();

    if (existingNotif) {
      console.log(`[notify-admin-pending-payment] Already notified for payment ${payment_id}`);
      return new Response(
        JSON.stringify({ ok: true, message: "Already notified", skipped: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get user details if user_id provided
    let userEmail = "Unknown user";
    let userName = "Unknown";
    if (user_id) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('email, full_name')
        .eq('id', user_id)
        .maybeSingle();
      
      if (profile) {
        userEmail = profile.email || "Unknown";
        userName = profile.full_name || "Unknown";
      }
    }

    // Create notification in database for admin panel
    const notificationBody = `${userName} (${userEmail}) submitted a ${method || 'manual'} payment${amount ? ` of ${currency || 'USD'} ${amount}` : ''}${plan_name ? ` for ${plan_name}` : ''}.`;
    
    const { error: notifError } = await supabase
      .from('notifications')
      .insert({
        user_id: null, // Broadcast to admins
        audience: 'admin',
        title: 'New Payment Pending Review',
        body: notificationBody,
        type: 'warning',
        link: `/admin/pending-payments?payment=${payment_id}`,
        is_read: false,
      });

    if (notifError) {
      console.error("[notify-admin-pending-payment] Failed to create notification:", notifError);
    } else {
      console.log("[notify-admin-pending-payment] Created admin notification in database");
    }

    // Send email via Resend if configured
    if (RESEND_API_KEY) {
      const emailHtml = `
        <h2>🔔 New Payment Pending Review</h2>
        <p>A new payment requires your attention:</p>
        <table style="border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Payment ID</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${payment_id}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">User</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${userName} (${userEmail})</td>
          </tr>
          ${amount ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Amount</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${currency || 'USD'} ${amount}</td>
          </tr>
          ` : ''}
          ${method ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Method</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${method}</td>
          </tr>
          ` : ''}
          ${plan_name ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Plan</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${plan_name}</td>
          </tr>
          ` : ''}
        </table>
        <p>
          <a href="https://ignitiaglobal.com/admin/pending-payments" 
             style="display: inline-block; padding: 12px 24px; background-color: #7c3aed; color: white; text-decoration: none; border-radius: 6px;">
            Review Payment
          </a>
        </p>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">
          This is an automated notification from Ignitia.
        </p>
      `;

      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "Ignitia Alerts <alerts@ignitiaglobal.com>",
          to: [ADMIN_EMAIL],
          subject: `🔔 Payment Pending Review - ${userName}`,
          html: emailHtml,
        }),
      });

      if (!emailRes.ok) {
        const errorText = await emailRes.text();
        console.error("[notify-admin-pending-payment] Failed to send email:", errorText);
      } else {
        console.log("[notify-admin-pending-payment] Email alert sent successfully");
      }
    } else {
      console.log("[notify-admin-pending-payment] RESEND_API_KEY not configured, skipping email");
    }

    return new Response(
      JSON.stringify({ 
        ok: true, 
        message: "Admin notification sent",
        notification_created: !notifError,
        email_sent: !!RESEND_API_KEY
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[notify-admin-pending-payment] Error:", error);
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
