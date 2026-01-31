import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface DeleteRequest {
  confirmPhrase: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify admin status
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !userData?.user) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = userData.user.id;

    // Check if user is admin
    const { data: adminData, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (adminError || !adminData) {
      console.error("Admin check failed:", adminError);
      return new Response(
        JSON.stringify({ error: "Unauthorized: Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body: DeleteRequest = await req.json();
    const { confirmPhrase } = body;

    // Validate confirmation phrase
    const expectedPhrase = "DELETE ALL PROGRAMS";
    if (confirmPhrase !== expectedPhrase) {
      return new Response(
        JSON.stringify({ error: "Invalid confirmation phrase" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`[admin-delete-all-programs] User ${userId} confirmed deletion`);

    // Get count before deletion for audit
    const { count: beforeCount } = await supabase
      .from("programs")
      .select("id", { count: "exact", head: true });

    // Delete all program visibility entries first (foreign key constraint)
    const { error: visibilityError } = await supabase
      .from("program_visibility")
      .delete()
      .neq("program_id", "00000000-0000-0000-0000-000000000000"); // Delete all

    if (visibilityError) {
      console.error("Error deleting program visibility:", visibilityError);
    }

    // Delete all favorites referencing programs
    const { error: favoritesError } = await supabase
      .from("favorites")
      .delete()
      .not("program_id", "is", null);

    if (favoritesError) {
      console.error("Error deleting program favorites:", favoritesError);
    }

    // Delete all programs
    const { error: deleteError } = await supabase
      .from("programs")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000"); // Delete all

    if (deleteError) {
      console.error("Error deleting programs:", deleteError);
      return new Response(
        JSON.stringify({ error: deleteError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Log audit action
    await supabase.from("activity_log").insert({
      actor: userId,
      action: "delete_all_programs",
      subject_type: "programs",
      subject_id: userId,
      metadata: {
        deleted_count: beforeCount || 0,
        timestamp: new Date().toISOString(),
      },
    });

    console.log(`[admin-delete-all-programs] Deleted ${beforeCount || 0} programs`);

    return new Response(
      JSON.stringify({
        success: true,
        deleted_count: beforeCount || 0,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("[admin-delete-all-programs] Error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
