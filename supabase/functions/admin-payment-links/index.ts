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
  if (!auth) return null;
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { Authorization: auth, apikey: SERVICE_KEY }
  });
  if (!r.ok) return null;
  const j = await r.json();
  return j?.id ?? null;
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

    console.log("Admin payment links request received");

    // 1) Auth → ensure caller is admin
    const uid = await getUserIdFromAuth(req);
    if (!uid) {
      console.log("No user ID found in auth");
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("User ID:", uid);

    // Check if user is admin via user_roles table
    const rolesRes = await fetch(
      `${SUPABASE_URL}/rest/v1/user_roles?select=role&user_id=eq.${uid}&role=eq.admin`,
      { headers: H_SVC }
    );
    const roles = await rolesRes.json() as any[];
    
    console.log("Roles found:", roles);
    
    if (roles.length === 0) {
      console.log("User is not admin");
      return new Response(
        JSON.stringify({ error: "Forbidden" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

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

    console.log("Fetching payment links from:", url.toString());

    const linksRes = await fetch(url.toString(), { headers: H_SVC });
    const links = await linksRes.json() as Array<{
      order_id: string;
      user_id: string;
      plan_key: string;
      created_at: string
    }>;

    console.log("Found payment links:", links.length);

    // 4) Hydrate with basic profile info (name/email) if available
    // Batch fetch profiles for distinct user_ids
    const ids = Array.from(new Set(links.map(l => l.user_id)));
    let profiles: Record<string, { full_name: string | null; email: string | null }> = {};
    
    if (ids.length) {
      const q = `${SUPABASE_URL}/rest/v1/profiles?select=id,full_name,email&id=in.(${ids.map(id => `"${id}"`).join(",")})`;
      console.log("Fetching profiles for:", ids.length, "users");
      const pr2 = await fetch(q, { headers: H_SVC });
      const rows = await pr2.json() as any[];
      profiles = rows.reduce((acc, r) => {
        acc[r.id] = { full_name: r.full_name ?? null, email: r.email ?? null };
        return acc;
      }, {} as Record<string, { full_name: string | null; email: string | null }>);
    }

    const data = links.map(l => ({
      order_id: l.order_id,
      user_id: l.user_id,
      user_name: profiles[l.user_id]?.full_name ?? null,
      user_email: profiles[l.user_id]?.email ?? null,
      plan_key: l.plan_key,
      created_at: l.created_at
    }));

    console.log("Returning", data.length, "rows");

    return new Response(
      JSON.stringify({ rows: data }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("Error in admin-payment-links:", e);
    return new Response(
      JSON.stringify({ error: (e as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
