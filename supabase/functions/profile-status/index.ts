import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY  = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    
    if (!userId) {
      return new Response(
        JSON.stringify({ error: "missing userId" }), 
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    console.log("Checking profile status for user:", userId);

    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/profiles?select=is_premium,premium_until&id=eq.${userId}`, 
      {
        headers: { 
          "apikey": SERVICE_KEY, 
          "Authorization": `Bearer ${SERVICE_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const rows = await res.json() as any[];
    const row = rows?.[0] || { is_premium: false, premium_until: null };

    console.log("Profile status:", row);

    return new Response(
      JSON.stringify(row), 
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("Error in profile-status:", e);
    return new Response(
      JSON.stringify({ error: (e as Error).message }), 
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
