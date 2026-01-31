import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Grace period in days before auto-archiving
const GRACE_PERIOD_DAYS = 7;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check for dry run mode (can be set via query param or env)
    const url = new URL(req.url);
    const isDryRun = url.searchParams.get("dry_run") === "true" || 
                     Deno.env.get("AUTO_ARCHIVE_DRY_RUN") === "true";

    console.log(`[cron-auto-archive-programs] Starting auto-archive check (dry_run: ${isDryRun})`);

    // Calculate the threshold date (deadline + grace period must be in the past)
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() - GRACE_PERIOD_DAYS);
    const thresholdISO = thresholdDate.toISOString().split('T')[0]; // YYYY-MM-DD format

    console.log(`[cron-auto-archive-programs] Threshold date: ${thresholdISO}`);

    // Find programs that should be archived:
    // - Not already archived (archived_at IS NULL)
    // - Have a deadline that is past the threshold
    const { data: programsToArchive, error: selectError } = await supabase
      .from("programs")
      .select("id, title, slug, deadline")
      .is("archived_at", null)
      .not("deadline", "is", null)
      .lt("deadline", thresholdISO);

    if (selectError) {
      console.error("Error finding programs to archive:", selectError);
      return new Response(
        JSON.stringify({ error: selectError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const programCount = programsToArchive?.length || 0;
    console.log(`[cron-auto-archive-programs] Found ${programCount} programs to archive`);

    if (programCount === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          dry_run: isDryRun,
          archived_count: 0,
          message: "No programs to archive",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Log what would be archived in dry run mode
    if (isDryRun) {
      console.log("[cron-auto-archive-programs] DRY RUN - Would archive:");
      programsToArchive?.forEach(p => {
        console.log(`  - ${p.title} (slug: ${p.slug}, deadline: ${p.deadline})`);
      });

      return new Response(
        JSON.stringify({
          success: true,
          dry_run: true,
          would_archive_count: programCount,
          programs: programsToArchive?.map(p => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            deadline: p.deadline,
          })),
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Archive the programs
    const programIds = programsToArchive?.map(p => p.id) || [];
    const { error: updateError } = await supabase
      .from("programs")
      .update({ archived_at: new Date().toISOString() })
      .in("id", programIds);

    if (updateError) {
      console.error("Error archiving programs:", updateError);
      return new Response(
        JSON.stringify({ error: updateError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Log audit action
    await supabase.from("activity_log").insert({
      actor: "00000000-0000-0000-0000-000000000000", // System actor
      action: "AUTO_ARCHIVE",
      subject_type: "programs",
      subject_id: "00000000-0000-0000-0000-000000000000",
      metadata: {
        affected_count: programCount,
        date_field_used: "deadline",
        grace_days: GRACE_PERIOD_DAYS,
        threshold_date: thresholdISO,
        archived_slugs: programsToArchive?.map(p => p.slug),
      },
    });

    console.log(`[cron-auto-archive-programs] Successfully archived ${programCount} programs`);

    return new Response(
      JSON.stringify({
        success: true,
        dry_run: false,
        archived_count: programCount,
        archived_programs: programsToArchive?.map(p => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          deadline: p.deadline,
        })),
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("[cron-auto-archive-programs] Error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
