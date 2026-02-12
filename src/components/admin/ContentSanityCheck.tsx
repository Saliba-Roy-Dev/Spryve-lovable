import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BarChart3, Loader2 } from "lucide-react";

interface TierCount {
  tier: string;
  count: number;
}

interface SanityResult {
  totalActive: number;
  totalArchived: number;
  totalTrashed: number;
  tierBreakdown: TierCount[];
}

interface ContentSanityCheckProps {
  contentType: "programs" | "resources";
}

export function ContentSanityCheck({ contentType }: ContentSanityCheckProps) {
  const [result, setResult] = useState<SanityResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runCheck = async () => {
    setLoading(true);
    try {
      const table = contentType;
      const visTable = contentType === "programs" ? "program_visibility" : "resource_visibility";
      const fkCol = contentType === "programs" ? "program_id" : "resource_id";

      // Get counts
      const [activeRes, archivedRes, trashedRes, visRes] = await Promise.all([
        supabase.from(table).select("id", { count: "exact", head: true }).is("deleted_at", null).is("archived_at", null),
        supabase.from(table).select("id", { count: "exact", head: true }).is("deleted_at", null).not("archived_at", "is", null),
        supabase.from(table).select("id", { count: "exact", head: true }).not("deleted_at", "is", null),
        supabase.from(visTable).select("tier"),
      ]);

      // Count by tier
      const tierMap: Record<string, number> = {};
      (visRes.data || []).forEach((row: any) => {
        const t = row.tier || "free_paid";
        tierMap[t] = (tierMap[t] || 0) + 1;
      });

      // Items without explicit visibility = free_paid
      const totalWithVis = Object.values(tierMap).reduce((a, b) => a + b, 0);
      const totalAll = (activeRes.count || 0) + (archivedRes.count || 0) + (trashedRes.count || 0);
      const implicitFree = totalAll - totalWithVis;
      if (implicitFree > 0) {
        tierMap["free_paid (default)"] = (tierMap["free_paid (default)"] || 0) + implicitFree;
      }

      setResult({
        totalActive: activeRes.count || 0,
        totalArchived: archivedRes.count || 0,
        totalTrashed: trashedRes.count || 0,
        tierBreakdown: Object.entries(tierMap).map(([tier, count]) => ({ tier, count })).sort((a, b) => b.count - a.count),
      });
    } catch (err) {
      console.error("Sanity check error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <Button variant="outline" size="sm" onClick={runCheck} disabled={loading} className="gap-2">
        {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <BarChart3 className="h-3 w-3" />}
        Content Check
      </Button>
      {result && (
        <Alert className="border-muted bg-muted/30 text-xs font-mono">
          <BarChart3 className="h-4 w-4" />
          <AlertTitle className="text-sm">{contentType} sanity check</AlertTitle>
          <AlertDescription className="space-y-1 mt-1">
            <div>Active: {result.totalActive} | Archived: {result.totalArchived} | Trashed: {result.totalTrashed}</div>
            <div className="mt-1 font-semibold">By tier:</div>
            {result.tierBreakdown.map((t) => (
              <div key={t.tier}>{t.tier}: {t.count}</div>
            ))}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
