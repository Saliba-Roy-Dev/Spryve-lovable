import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ProgramRow {
  slug: string;
  title: string;
  short_desc: string;
  description: string;
  category: string;
  industry: string;
  location: string;
  deadline?: string;
  start_date?: string;
  tags?: string[];
  is_public?: boolean;
  logo_url?: string;
  cover_url?: string;
  "Link to apply"?: string;
  sub_industry?: string;
  archived?: boolean;
}

interface ImportRequest {
  rows: ProgramRow[];
  mode: "upsert" | "replace";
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

    const body: ImportRequest = await req.json();
    const { rows, mode } = body;

    if (!rows || !Array.isArray(rows) || rows.length === 0) {
      return new Response(
        JSON.stringify({ error: "No valid rows provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`[admin-import-programs] Processing ${rows.length} rows in ${mode} mode`);

    const errors: { row: number; error: string }[] = [];
    let insertedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    // If replace mode, get existing slugs to track deletions
    let existingSlugs: Set<string> = new Set();
    if (mode === "replace") {
      const { data: existingPrograms } = await supabase
        .from("programs")
        .select("slug");
      existingSlugs = new Set((existingPrograms || []).map(p => p.slug));
    }

    const processedSlugs: Set<string> = new Set();

    // Process in batches of 50
    const batchSize = 50;
    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      
      for (let j = 0; j < batch.length; j++) {
        const rowIndex = i + j + 1;
        const row = batch[j];

        // Validate required fields
        if (!row.slug?.trim()) {
          errors.push({ row: rowIndex, error: "Missing required field: slug" });
          skippedCount++;
          continue;
        }
        if (!row.title?.trim()) {
          errors.push({ row: rowIndex, error: "Missing required field: title" });
          skippedCount++;
          continue;
        }
        if (!row.short_desc?.trim()) {
          errors.push({ row: rowIndex, error: "Missing required field: short_desc" });
          skippedCount++;
          continue;
        }
        if (!row.description?.trim()) {
          errors.push({ row: rowIndex, error: "Missing required field: description" });
          skippedCount++;
          continue;
        }
        if (!row.category?.trim()) {
          errors.push({ row: rowIndex, error: "Missing required field: category" });
          skippedCount++;
          continue;
        }
        if (!row.industry?.trim()) {
          errors.push({ row: rowIndex, error: "Missing required field: industry" });
          skippedCount++;
          continue;
        }
        if (!row.location?.trim()) {
          errors.push({ row: rowIndex, error: "Missing required field: location" });
          skippedCount++;
          continue;
        }

        // Check for duplicate slugs within file
        if (processedSlugs.has(row.slug.trim())) {
          errors.push({ row: rowIndex, error: `Duplicate slug in file: ${row.slug}` });
          skippedCount++;
          continue;
        }
        processedSlugs.add(row.slug.trim());

        // Prepare the upsert data
        const programData: Record<string, unknown> = {
          slug: row.slug.trim(),
          title: row.title.trim(),
          short_desc: row.short_desc.trim(),
          description: row.description.trim(),
          category: row.category.trim(),
          industry: row.industry.trim(),
          location: row.location.trim(),
          deadline: row.deadline?.trim() || null,
          start_date: row.start_date?.trim() || null,
          tags: row.tags || [],
          is_public: row.is_public ?? true,
          logo_url: row.logo_url?.trim() || null,
          cover_url: row.cover_url?.trim() || null,
          "Link to apply": row["Link to apply"]?.trim() || null,
          sub_industry: row.sub_industry?.trim() || null,
          updated_at: new Date().toISOString(),
        };

        // Handle archived column - only set if explicitly specified
        if (row.archived === true) {
          programData.archived_at = new Date().toISOString();
        } else if (row.archived === false) {
          programData.archived_at = null;
        }
        // If row.archived is undefined, don't modify archived_at (preserve existing value)

        // Check if exists for counting
        const { data: existing } = await supabase
          .from("programs")
          .select("id")
          .eq("slug", programData.slug)
          .maybeSingle();

        const isUpdate = !!existing;

        // Upsert
        const { error: upsertError } = await supabase
          .from("programs")
          .upsert(programData, { onConflict: "slug" });

        if (upsertError) {
          console.error(`Error upserting row ${rowIndex}:`, upsertError);
          errors.push({ row: rowIndex, error: upsertError.message });
          skippedCount++;
        } else {
          if (isUpdate) {
            updatedCount++;
          } else {
            insertedCount++;
          }
        }
      }
    }

    // If replace mode, delete programs not in the import
    let deletedCount = 0;
    if (mode === "replace") {
      const slugsToDelete = [...existingSlugs].filter(s => !processedSlugs.has(s));
      if (slugsToDelete.length > 0) {
        const { error: deleteError } = await supabase
          .from("programs")
          .delete()
          .in("slug", slugsToDelete);
        
        if (!deleteError) {
          deletedCount = slugsToDelete.length;
        } else {
          console.error("Error deleting programs:", deleteError);
        }
      }
    }

    // Log audit action
    await supabase.from("activity_log").insert({
      actor: userId,
      action: "bulk_import_programs",
      subject_type: "programs",
      subject_id: userId,
      metadata: {
        mode,
        insertedCount,
        updatedCount,
        skippedCount,
        deletedCount,
        totalRows: rows.length,
        errorCount: errors.length,
      },
    });

    console.log(`[admin-import-programs] Complete: inserted=${insertedCount}, updated=${updatedCount}, skipped=${skippedCount}, deleted=${deletedCount}`);

    return new Response(
      JSON.stringify({
        success: true,
        insertedCount,
        updatedCount,
        skippedCount,
        deletedCount,
        errors,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("[admin-import-programs] Error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
