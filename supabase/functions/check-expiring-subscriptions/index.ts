import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
  try {
    console.log("Checking for expiring subscriptions...");

    // Calculate date 7 days from now
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
    const sevenDaysFromNowStr = sevenDaysFromNow.toISOString();

    const eightDaysFromNow = new Date();
    eightDaysFromNow.setDate(eightDaysFromNow.getDate() + 8);
    const eightDaysFromNowStr = eightDaysFromNow.toISOString();

    // Fetch profiles with subscriptions expiring in 7 days
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/profiles?is_premium=eq.true&premium_until=gte.${sevenDaysFromNowStr}&premium_until=lt.${eightDaysFromNowStr}&select=id,email,full_name,premium_until`,
      {
        headers: {
          "apikey": SERVICE_KEY,
          "Authorization": `Bearer ${SERVICE_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!res.ok) {
      throw new Error(`Failed to fetch profiles: ${await res.text()}`);
    }

    const profiles = await res.json() as Array<{
      id: string;
      email: string | null;
      full_name: string | null;
      premium_until: string;
    }>;

    console.log(`Found ${profiles.length} subscriptions expiring in 7 days`);

    // Send reminder emails
    const emailPromises = profiles.map(async (profile) => {
      if (!profile.email) return;

      const expiryDate = new Date(profile.premium_until);
      const formattedDate = expiryDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      try {
        const emailRes = await fetch(`${SUPABASE_URL}/functions/v1/send-subscription-email`, {
          method: 'POST',
          headers: {
            "Authorization": `Bearer ${SERVICE_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            type: 'expiry-reminder',
            email: profile.email,
            userName: profile.full_name || 'there',
            planName: 'Premium',
            expiryDate: formattedDate,
            daysRemaining: 7,
          }),
        });

        if (!emailRes.ok) {
          console.error(`Failed to send email to ${profile.email}:`, await emailRes.text());
        } else {
          console.log(`Reminder email sent to ${profile.email}`);
        }
      } catch (error) {
        console.error(`Error sending email to ${profile.email}:`, error);
      }
    });

    await Promise.all(emailPromises);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Processed ${profiles.length} expiring subscriptions`,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in check-expiring-subscriptions:", error);
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
});
