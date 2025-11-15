import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY  = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const HDRS = { 
  "apikey": SERVICE_KEY, 
  "Authorization": `Bearer ${SERVICE_KEY}`, 
  "Content-Type": "application/json" 
};

serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const { orderId, userId, planKey } = await req.json();

    if (!orderId || !userId || !planKey) {
      return new Response(
        JSON.stringify({ error: "Missing orderId/userId/planKey" }), 
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    console.log("Linking order:", { orderId, userId, planKey });

    // Idempotent upsert by order_id
    const insertRes = await fetch(`${SUPABASE_URL}/rest/v1/payment_links`, {
      method: "POST",
      headers: HDRS,
      body: JSON.stringify({ order_id: orderId, user_id: userId, plan_key: planKey }),
    });

    if (!insertRes.ok) {
      // Try update if already exists
      console.log("Insert failed, attempting update");
      const updateRes = await fetch(
        `${SUPABASE_URL}/rest/v1/payment_links?order_id=eq.${orderId}`, 
        {
          method: "PATCH", 
          headers: HDRS, 
          body: JSON.stringify({ user_id: userId, plan_key: planKey })
        }
      );

      if (!updateRes.ok) {
        console.error("Update failed:", await updateRes.text());
      }
    }

    console.log("Order linked successfully");
    return new Response(
      JSON.stringify({ ok: true }), 
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("Error in link-order:", e);
    return new Response(
      JSON.stringify({ error: (e as Error).message }), 
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
