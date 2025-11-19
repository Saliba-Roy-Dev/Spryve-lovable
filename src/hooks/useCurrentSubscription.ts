import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface CurrentSubscription {
  id: string;
  plan_id: string;
  status: string;
  next_billing_at: string | null;
  cancel_at_period_end: boolean;
}

export function useCurrentSubscription() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<CurrentSubscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSubscription() {
      if (!user) {
        setSubscription(null);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('subscriptions')
          .select('id, plan_id, status, next_billing_at, cancel_at_period_end')
          .eq('user_id', user.id)
          .order('next_billing_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) throw error;

        // Check if subscription is active and not expired
        if (data) {
          const isActive = ['active', 'trialing'].includes(data.status);
          const notExpired = data.next_billing_at 
            ? new Date(data.next_billing_at) > new Date() 
            : false;

          setSubscription(isActive && notExpired ? data : null);
        } else {
          setSubscription(null);
        }
      } catch (error) {
        console.error('Error fetching subscription:', error);
        setSubscription(null);
      } finally {
        setLoading(false);
      }
    }

    fetchSubscription();
  }, [user]);

  return { subscription, loading };
}
