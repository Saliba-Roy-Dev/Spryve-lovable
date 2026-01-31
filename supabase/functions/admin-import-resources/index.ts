import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ResourceRow {
  slug: string;
  title: string;
  short_desc: string;
  kind: string;
  external_url: string;
  description?: string;
  tags?: string[];
  is_public?: boolean;
  logo_url?: string;
  industry?: string;
  industries?: string[];
  archived?: boolean;
}

interface ImportRequest {
  rows: ResourceRow[];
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

    console.log(`[admin-import-resources] Processing ${rows.length} rows in ${mode} mode`);

    const errors: { row: number; error: string }[] = [];
    let insertedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    // If replace mode, get existing slugs to track deletions
    let existingSlugs: Set<string> = new Set();
    if (mode === "replace") {
      const { data: existingResources } = await supabase
        .from("resources")
        .select("slug");
      existingSlugs = new Set((existingResources || []).filter(r => r.slug).map(r => r.slug));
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
        if (!row.kind?.trim()) {
          errors.push({ row: rowIndex, error: "Missing required field: kind" });
          skippedCount++;
          continue;
        }
        if (!row.external_url?.trim()) {
          errors.push({ row: rowIndex, error: "Missing required field: external_url" });
          skippedCount++;
          continue;
        }

        // Validate URL format
        try {
          new URL(row.external_url.trim());
        } catch {
          errors.push({ row: rowIndex, error: `Invalid URL format: ${row.external_url}` });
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
        const resourceData: Record<string, unknown> = {
          slug: row.slug.trim(),
          title: row.title.trim(),
          short_desc: row.short_desc.trim(),
          kind: row.kind.trim(),
          external_url: row.external_url.trim(),
          description: row.description?.trim() || null,
          tags: row.tags || [],
          is_public: row.is_public ?? true,
          logo_url: row.logo_url?.trim() || null,
          industry: row.industry?.trim() || null,
          industries: row.industries || null,
          updated_at: new Date().toISOString(),
        };

        // Handle archived column - only set if explicitly specified
        if (row.archived === true) {
          resourceData.archived_at = new Date().toISOString();
        } else if (row.archived === false) {
          resourceData.archived_at = null;
        }
        // If row.archived is undefined, don't modify archived_at (preserve existing value)

        // Check if exists for counting
        const { data: existing } = await supabase
          .from("resources")
          .select("id")
          .eq("slug", resourceData.slug)
          .maybeSingle();

        const isUpdate = !!existing;

        // Upsert
        const { error: upsertError } = await supabase
          .from("resources")
          .upsert(resourceData, { onConflict: "slug" });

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

    // If replace mode, delete resources not in the import
    let deletedCount = 0;
    if (mode === "replace") {
      const slugsToDelete = [...existingSlugs].filter(s => !processedSlugs.has(s));
      if (slugsToDelete.length > 0) {
        const { error: deleteError } = await supabase
          .from("resources")
          .delete()
          .in("slug", slugsToDelete);
        
        if (!deleteError) {
          deletedCount = slugsToDelete.length;
        } else {
          console.error("Error deleting resources:", deleteError);
        }
      }
    }

    // Log audit action
    await supabase.from("activity_log").insert({
      actor: userId,
      action: "bulk_import_resources",
      subject_type: "resources",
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

    console.log(`[admin-import-resources] Complete: inserted=${insertedCount}, updated=${updatedCount}, skipped=${skippedCount}, deleted=${deletedCount}`);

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
    console.error("[admin-import-resources] Error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
