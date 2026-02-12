import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Plan {
  id: string;
  slug: string;
  name: string;
  amount_minor: number;
  currency: string;
  description: string | null;
  is_active: boolean;
}

export function usePlans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  useEffect(() => {
    // Only fetch once
    if (hasFetched) return;

    async function fetchPlans() {
      try {
        const { data, error: fetchError } = await supabase
          .from('plans')
          .select('*')
          .eq('is_active', true)
          .order('amount_minor', { ascending: true });

        if (import.meta.env.DEV) {
          console.log('[usePlans] fetch result:', { count: data?.length, error: fetchError, data });
        }

        if (fetchError) throw fetchError;

        setPlans(data || []);
        setHasFetched(true);
      } catch (err) {
        console.error('Failed to fetch plans:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch plans');
      } finally {
        setLoading(false);
      }
    }

    fetchPlans();
  }, [hasFetched]);

  return { plans, loading, error };
}
