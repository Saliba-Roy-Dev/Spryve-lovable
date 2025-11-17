import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY  = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const HDRS = { 
  "apikey": SERVICE_KEY, 
  "Authorization": `Bearer ${SERVICE_KEY}`, 
  "Content-Type": "application/json" 
};

function addMonths(d: Date, m: number) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + m);
  return x;
}

serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const evt = await req.json();
    console.log("Purpl webhook received:", JSON.stringify(evt, null, 2));

    // Extract status and orderId from common fields Purpl uses
    const status = (evt?.status || evt?.type || "").toLowerCase();
    const paid = status.includes("paid") || status.includes("success") || status.includes("complete");

    const orderId =
      evt?.order?.id ??
      evt?.data?.order?.id ??
      evt?.data?.id ??
      evt?.id;

    if (!orderId) {
      console.error("Missing orderId in webhook");
      return new Response(
        JSON.stringify({ error: "Missing orderId in webhook" }), 
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    console.log("Processing order:", orderId, "Status:", status, "Paid:", paid);

    if (!paid) {
      console.log("Skipping non-paid event");
      return new Response(
        JSON.stringify({ ok: true, skipped: true }), 
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Look up who owns this order
    const linkRes = await fetch(
      `${SUPABASE_URL}/rest/v1/payment_links?select=user_id,plan_key&order_id=eq.${orderId}`, 
      { headers: HDRS }
    );
    const linkRows = await linkRes.json() as Array<{ user_id: string; plan_key: "monthly"|"quarterly"|"yearly" }>;
    const link = linkRows?.[0];

    if (!link?.user_id) {
      console.error("No payment link found for order:", orderId);
      return new Response(
        JSON.stringify({ ok: true, missing: "link" }), 
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    console.log("Found payment link:", link);

    // Calculate premium expiry based on plan
    const months = link.plan_key === "yearly" ? 12 : link.plan_key === "quarterly" ? 3 : 1;
    const until = addMonths(new Date(), months).toISOString();

    console.log("Flipping user to premium:", { userId: link.user_id, until });

    // Flip profile to premium
    const updateRes = await fetch(
      `${SUPABASE_URL}/rest/v1/profiles?id=eq.${link.user_id}`, 
      {
        method: "PATCH",
        headers: HDRS,
        body: JSON.stringify({ is_premium: true, premium_until: until }),
      }
    );

    if (!updateRes.ok) {
      console.error("Failed to update profile:", await updateRes.text());
      throw new Error("Failed to update profile");
    }

    console.log("Profile updated successfully");

    // Send email notification to user
    try {
      const profileRes = await fetch(
        `${SUPABASE_URL}/rest/v1/profiles?id=eq.${link.user_id}`,
        { headers: HDRS }
      );
      const profiles = await profileRes.json();
      const profile = profiles?.[0];

      if (profile?.email) {
        const planNames = {
          monthly: "Monthly Premium",
          quarterly: "Quarterly Premium", 
          yearly: "Annual Premium"
        };

        const emailRes = await fetch(
          `${SUPABASE_URL}/functions/v1/send-subscription-email`,
          {
            method: "POST",
            headers: HDRS,
            body: JSON.stringify({
              type: "payment-confirmation",
              email: profile.email,
              userName: profile.full_name || profile.email,
              planName: planNames[link.plan_key] || link.plan_key,
              amount: months === 12 ? 99 : months === 3 ? 30 : 10,
              currency: "USD",
              expiryDate: until
            })
          }
        );

        if (!emailRes.ok) {
          console.error("Failed to send email:", await emailRes.text());
        } else {
          console.log("Email notification sent successfully");
        }
      }
    } catch (emailError) {
      console.error("Error sending email notification:", emailError);
      // Don't fail the webhook if email fails
    }

    return new Response(
      JSON.stringify({ ok: true }), 
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("Error in purpl-webhook:", e);
    return new Response(
      JSON.stringify({ error: (e as Error).message }), 
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }
});
