import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const ADMIN_EMAIL = "admin@ignitiaglobal.com"; // Configure this in your settings

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Checking for old pending payments...");

    // Get pending Purpl payments older than 24 hours
    const yesterday = new Date();
    yesterday.setHours(yesterday.getHours() - 24);

    const paymentsRes = await fetch(
      `${SUPABASE_URL}/rest/v1/payments?select=*&provider=eq.purpl&status=eq.pending&created_at=lt.${yesterday.toISOString()}`,
      {
        headers: {
          apikey: SERVICE_KEY,
          Authorization: `Bearer ${SERVICE_KEY}`,
        },
      }
    );

    if (!paymentsRes.ok) {
      throw new Error(`Failed to fetch payments: ${await paymentsRes.text()}`);
    }

    const oldPayments = await paymentsRes.json();
    console.log(`Found ${oldPayments.length} old pending payments`);

    if (oldPayments.length === 0) {
      return new Response(
        JSON.stringify({ 
          ok: true, 
          message: "No old pending payments found",
          count: 0 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get user details for the payments
    const userIds = [...new Set(oldPayments.map((p: any) => p.user_id))];
    const profilesRes = await fetch(
      `${SUPABASE_URL}/rest/v1/profiles?select=id,email,full_name&id=in.(${userIds.join(",")})`,
      {
        headers: {
          apikey: SERVICE_KEY,
          Authorization: `Bearer ${SERVICE_KEY}`,
        },
      }
    );

    const profiles = await profilesRes.json();

    // Build alert message
    const paymentDetails = oldPayments.map((payment: any) => {
      const profile = profiles.find((p: any) => p.id === payment.user_id);
      const age = Math.floor(
        (Date.now() - new Date(payment.created_at).getTime()) / (1000 * 60 * 60)
      );
      return {
        user: profile?.email || profile?.full_name || "Unknown",
        amount: `${payment.currency} ${payment.amount}`,
        orderId: payment.provider_payment_id,
        age: `${age} hours`,
        created: payment.created_at,
      };
    });

    console.log("Old payment details:", paymentDetails);

    // Send email alert if Resend is configured
    if (RESEND_API_KEY) {
      const emailBody = `
        <h2>⚠️ Old Pending Purpl Payments Detected</h2>
        <p>There are ${oldPayments.length} Purpl payment(s) that have been pending for more than 24 hours:</p>
        <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse;">
          <thead>
            <tr>
              <th>User</th>
              <th>Amount</th>
              <th>Order ID</th>
              <th>Age</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            ${paymentDetails
              .map(
                (p: any) => `
              <tr>
                <td>${p.user}</td>
                <td>${p.amount}</td>
                <td>${p.orderId}</td>
                <td>${p.age}</td>
                <td>${new Date(p.created).toLocaleString()}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
        <p>
          <a href="https://ignitiaglobal.com/admin/pending-payments">
            Click here to review and manually activate these payments
          </a>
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
          subject: `⚠️ ${oldPayments.length} Old Pending Payments Detected`,
          html: emailBody,
        }),
      });

      if (!emailRes.ok) {
        console.error("Failed to send email alert:", await emailRes.text());
      } else {
        console.log("Email alert sent successfully");
      }
    }

    return new Response(
      JSON.stringify({
        ok: true,
        message: `Found ${oldPayments.length} old pending payments`,
        count: oldPayments.length,
        payments: paymentDetails,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error checking old payments:", error);
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
