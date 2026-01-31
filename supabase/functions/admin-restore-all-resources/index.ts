import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RestoreRequest {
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

    // Validate confirmation phrase
    const body: RestoreRequest = await req.json();
    if (body.confirmPhrase !== "RESTORE ALL RESOURCES") {
      return new Response(
        JSON.stringify({ error: "Invalid confirmation phrase" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Count archived resources first
    const { count: archivedCount } = await supabase
      .from("resources")
      .select("id", { count: "exact", head: true })
      .not("archived_at", "is", null);

    console.log(`[admin-restore-all-resources] Found ${archivedCount} archived resources`);

    // Restore all archived resources
    const { error: restoreError } = await supabase
      .from("resources")
      .update({ archived_at: null })
      .not("archived_at", "is", null);

    if (restoreError) {
      console.error("Error restoring resources:", restoreError);
      return new Response(
        JSON.stringify({ error: restoreError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Log audit action
    await supabase.from("activity_log").insert({
      actor: userId,
      action: "RESTORE_ALL",
      subject_type: "resources",
      subject_id: userId,
      metadata: {
        restored_count: archivedCount || 0,
      },
    });

    console.log(`[admin-restore-all-resources] Restored ${archivedCount} resources`);

    return new Response(
      JSON.stringify({
        success: true,
        restored_count: archivedCount || 0,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("[admin-restore-all-resources] Error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
