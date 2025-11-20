import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const H_SVC = {
  "apikey": SERVICE_KEY,
  "Authorization": `Bearer ${SERVICE_KEY}`,
  "Content-Type": "application/json"
};

// Fetch current user from the Authorization Bearer token (Supabase Auth)
async function getUserIdFromAuth(req: Request): Promise<string | null> {
  const auth = req.headers.get("Authorization");
  console.log("Auth header present:", !!auth);
  
  if (!auth) return null;
  
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { Authorization: auth, apikey: SERVICE_KEY }
    });
    
    console.log("Auth response status:", r.status);
    
    if (!r.ok) {
      const errorText = await r.text();
      console.error("Auth error:", errorText);
      return null;
    }
    
    const j = await r.json();
    console.log("User ID from auth:", j?.id);
    return j?.id ?? null;
  } catch (error) {
    console.error("Error getting user from auth:", error);
    return null;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (req.method !== "GET") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    console.log("=== Admin payment links request started ===");

    // 1) Auth → ensure caller is admin
    const uid = await getUserIdFromAuth(req);
    if (!uid) {
      console.log("❌ No user ID found in auth");
      return new Response(
        JSON.stringify({ error: "Unauthorized - No valid session" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("✓ User authenticated:", uid);

    // Verify admin user using the canonical admin_users table
    const adminUrl = `${SUPABASE_URL}/rest/v1/admin_users?select=user_id&user_id=eq.${uid}`;
    console.log("Checking admin status for user:", uid);
    
    const adminRes = await fetch(adminUrl, { headers: H_SVC });
    
    if (!adminRes.ok) {
      console.error("Error fetching admin status:", adminRes.status);
      return new Response(
        JSON.stringify({ error: "Error checking admin status" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    const admins = await adminRes.json() as any[];
    console.log("Admin records found:", admins.length);
    
    if (admins.length === 0) {
      console.log("❌ User is not admin");
      return new Response(
        JSON.stringify({ error: "Forbidden - Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("✓ User is admin");

    // 2) Optional filters
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("orderId") ?? "";
    const planKey = searchParams.get("planKey") ?? "";
    const limit = Number(searchParams.get("limit") ?? "100");

    console.log("Filters:", { orderId, planKey, limit });

    // 3) Fetch mapping rows
    const base = `${SUPABASE_URL}/rest/v1/payment_links?select=order_id,user_id,plan_key,created_at&order=created_at.desc&limit=${Math.min(limit, 500)}`;
    const url = new URL(base);
    if (orderId) url.searchParams.set("order_id", `eq.${orderId}`);
    if (planKey) url.searchParams.set("plan_key", `eq.${planKey}`);

    console.log("Fetching payment links...");

    const linksRes = await fetch(url.toString(), { headers: H_SVC });
    
    if (!linksRes.ok) {
      console.error("Error fetching payment links:", linksRes.status);
      return new Response(
        JSON.stringify({ error: "Error fetching payment links" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    const links = await linksRes.json() as Array<{
      order_id: string;
      user_id: string;
      plan_key: string;
      created_at: string
    }>;

    console.log("✓ Found", links.length, "payment links");

    // 4) Hydrate with basic profile info (name/email) if available
    const ids = Array.from(new Set(links.map(l => l.user_id)));
    let profiles: Record<string, { full_name: string | null; email: string | null }> = {};
    
    if (ids.length > 0) {
      const profilesUrl = `${SUPABASE_URL}/rest/v1/profiles?select=id,full_name,email&id=in.(${ids.map(id => `"${id}"`).join(",")})`;
      console.log("Fetching profiles for", ids.length, "users");
      
      const pr2 = await fetch(profilesUrl, { headers: H_SVC });
      
      if (pr2.ok) {
        const rows = await pr2.json() as any[];
        profiles = rows.reduce((acc, r) => {
          acc[r.id] = { full_name: r.full_name ?? null, email: r.email ?? null };
          return acc;
        }, {} as Record<string, { full_name: string | null; email: string | null }>);
        console.log("✓ Loaded", rows.length, "profiles");
      } else {
        console.warn("Could not fetch profiles:", pr2.status);
      }
    }

    const data = links.map(l => ({
      order_id: l.order_id,
      user_id: l.user_id,
      user_name: profiles[l.user_id]?.full_name ?? null,
      user_email: profiles[l.user_id]?.email ?? null,
      plan_key: l.plan_key,
      created_at: l.created_at
    }));

    console.log("✓ Returning", data.length, "rows");
    console.log("=== Request completed successfully ===");

    return new Response(
      JSON.stringify({ rows: data }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("❌ Unhandled error in admin-payment-links:", e);
    return new Response(
      JSON.stringify({ error: (e as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
