import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface ContentCounts {
  freePrograms: number;
  paidOnlyPrograms: number;
  freeResources: number;
  paidOnlyResources: number;
}

export function useContentCounts() {
  const [counts, setCounts] = useState<ContentCounts | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCounts() {
      try {
        const [freePRes, paidPRes, freeRRes, paidRRes] = await Promise.all([
          supabase
            .from('program_visibility')
            .select('program_id', { count: 'exact', head: true })
            .in('tier', ['free', 'both', 'free_paid']),
          supabase
            .from('program_visibility')
            .select('program_id', { count: 'exact', head: true })
            .eq('tier', 'paid'),
          supabase
            .from('resource_visibility')
            .select('resource_id', { count: 'exact', head: true })
            .in('tier', ['free', 'both', 'free_paid']),
          supabase
            .from('resource_visibility')
            .select('resource_id', { count: 'exact', head: true })
            .eq('tier', 'paid'),
        ]);

        setCounts({
          freePrograms: freePRes.count ?? 0,
          paidOnlyPrograms: paidPRes.count ?? 0,
          freeResources: freeRRes.count ?? 0,
          paidOnlyResources: paidRRes.count ?? 0,
        });
      } catch (err) {
        console.error('Failed to fetch content counts:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchCounts();
  }, []);

  return { counts, loading };
}
