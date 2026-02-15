import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // Auth check
  const authHeader = req.headers.get("authorization");
  if (!authHeader) {
    return new Response(
      JSON.stringify({ ok: false, error: "Missing authorization header" }),
      { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user) {
    return new Response(
      JSON.stringify({ ok: false, error: "Unauthorized" }),
      { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }

  // Admin check via admin_users table (same as rest of app)
  const { data: adminData } = await userClient
    .from("admin_users")
    .select("user_id, role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminData) {
    return new Response(
      JSON.stringify({ ok: false, error: "Forbidden - Admin access required" }),
      { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }

  // Only super_admin and editor can write content
  const canEdit = adminData.role === "super_admin" || adminData.role === "editor";
  if (!canEdit && req.method !== "GET") {
    return new Response(
      JSON.stringify({ ok: false, error: "Forbidden - Insufficient permissions" }),
      { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }

  // Service role client for DB operations (bypasses RLS)
  const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    // POST = create
    if (req.method === "POST") {
      const body = await req.json();
      const { icon, title, description, detailed_description, is_active, priority } = body;

      if (!title || !description || !icon) {
        return new Response(
          JSON.stringify({ ok: false, error: "Title, description, and icon are required" }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      const { data, error } = await adminClient
        .from("coming_soon_features")
        .insert({
          icon: String(icon).slice(0, 50),
          title: String(title).slice(0, 200),
          description: String(description).slice(0, 1000),
          detailed_description: detailed_description ? String(detailed_description).slice(0, 5000) : null,
          is_active: typeof is_active === "boolean" ? is_active : true,
          priority: typeof priority === "number" ? priority : 100,
        })
        .select("*")
        .single();

      if (error) {
        console.error("Insert error:", error);
        return new Response(
          JSON.stringify({ ok: false, error: "Failed to create feature" }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      return new Response(
        JSON.stringify({ ok: true, data }),
        { status: 201, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // PATCH = update
    if (req.method === "PATCH") {
      const body = await req.json();
      const { id, ...updates } = body;

      if (!id) {
        return new Response(
          JSON.stringify({ ok: false, error: "Missing feature id" }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Sanitize updates
      const sanitized: Record<string, unknown> = {};
      if (updates.icon !== undefined) sanitized.icon = String(updates.icon).slice(0, 50);
      if (updates.title !== undefined) sanitized.title = String(updates.title).slice(0, 200);
      if (updates.description !== undefined) sanitized.description = String(updates.description).slice(0, 1000);
      if (updates.detailed_description !== undefined) sanitized.detailed_description = updates.detailed_description ? String(updates.detailed_description).slice(0, 5000) : null;
      if (typeof updates.is_active === "boolean") sanitized.is_active = updates.is_active;
      if (typeof updates.priority === "number") sanitized.priority = updates.priority;

      const { data, error } = await adminClient
        .from("coming_soon_features")
        .update(sanitized)
        .eq("id", id)
        .select("*")
        .single();

      if (error) {
        console.error("Update error:", error);
        return new Response(
          JSON.stringify({ ok: false, error: "Failed to update feature" }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      return new Response(
        JSON.stringify({ ok: true, data }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // DELETE
    if (req.method === "DELETE") {
      const url = new URL(req.url);
      const id = url.searchParams.get("id");

      if (!id) {
        return new Response(
          JSON.stringify({ ok: false, error: "Missing feature id" }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      const { error } = await adminClient
        .from("coming_soon_features")
        .delete()
        .eq("id", id);

      if (error) {
        console.error("Delete error:", error);
        return new Response(
          JSON.stringify({ ok: false, error: "Failed to delete feature" }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      return new Response(
        JSON.stringify({ ok: true }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    return new Response(
      JSON.stringify({ ok: false, error: "Method not allowed" }),
      { status: 405, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (err: any) {
    console.error("Error in coming-soon-admin:", err);
    return new Response(
      JSON.stringify({ ok: false, error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
