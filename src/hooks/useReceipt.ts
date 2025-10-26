import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Receipt {
  id: string;
  user_id: string;
  provider: string;
  provider_txn_id: string;
  plan_name: string;
  interval: string | null;
  amount_cents: number;
  currency: string;
  paid_at: string;
  period_start: string | null;
  period_end: string | null;
  payment_last4: string | null;
  payment_brand: string | null;
  extra: any;
  created_at: string;
}

export function useReceipt(receiptId: string | null | undefined) {
  const [data, setData] = useState<Receipt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchReceipt = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          throw new Error('Not authenticated');
        }

        // Use latest endpoint if no receipt ID provided
        const endpoint = receiptId 
          ? `receipts-api/receipts/${receiptId}`
          : 'receipts-api/receipts/latest';

        const response = await supabase.functions.invoke(endpoint, {
          method: 'GET',
        });

        if (response.error) {
          throw new Error(response.error.message);
        }

        if (!cancelled && response.data?.ok) {
          setData(response.data.data);
        } else if (!cancelled && !response.data?.ok) {
          throw new Error(response.data?.error || 'Failed to fetch receipt');
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err.message || 'Failed to fetch receipt');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchReceipt();

    return () => {
      cancelled = true;
    };
  }, [receiptId]);

  return { data, loading, error };
}
