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
    let tries = 0;
    const MAX_TRIES = 12; // 12 * 5s = 60s

    const fetchReceipt = async () => {
      tries += 1;
      
      try {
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

        // Handle edge function errors (including 404)
        if (response.error) {
          const errMsg = response.error.message || String(response.error);
          // If fetching latest and no receipts exist, that's not an error worth retrying
          if (!receiptId && (errMsg.includes('No receipts found') || errMsg.includes('404'))) {
            if (!cancelled) {
              setData(null);
              setLoading(false);
            }
            return;
          }
          throw new Error(response.error.message);
        }

        if (!cancelled && response.data?.ok) {
          if (response.data?.data) {
            setData(response.data.data);
            setLoading(false);
          } else {
            // No receipt exists (ok: true, data: null)
            setData(null);
            setLoading(false);
          }
        } else if (!cancelled) {
          // If no receipt found and we haven't maxed out tries, poll again
          if (tries < MAX_TRIES) {
            setTimeout(() => {
              if (!cancelled) fetchReceipt();
            }, 5000);
          } else {
            throw new Error(response.data?.error || 'Receipt not found');
          }
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err.message || 'Failed to fetch receipt');
          setLoading(false);
        }
      }
    };

    setLoading(true);
    fetchReceipt();

    return () => {
      cancelled = true;
    };
  }, [receiptId]);

  return { data, loading, error };
}
