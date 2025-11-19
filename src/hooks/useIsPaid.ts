import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useIsPaid() {
  const { user } = useAuth();
  const [isPaid, setIsPaid] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    const checkPaidStatus = async () => {
      if (!user) {
        if (mounted) {
          setIsPaid(false);
          setChecking(false);
        }
        return;
      }

      setChecking(true);
      try {
        // Check for active subscription
        const { data: subscription, error } = await supabase
          .from('subscriptions')
          .select('status, next_billing_at')
          .eq('user_id', user.id)
          .order('next_billing_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (mounted && !error && subscription) {
          // Check if subscription is active and not expired
          const isActive = ['active', 'trialing'].includes(subscription.status);
          const notExpired = subscription.next_billing_at 
            ? new Date(subscription.next_billing_at) > new Date() 
            : false;
          setIsPaid(isActive && notExpired);
        } else if (mounted) {
          // Fallback: check profile's is_premium flag for legacy support
          const { data: profile } = await supabase
            .from('profiles')
            .select('is_premium, premium_until')
            .eq('id', user.id)
            .maybeSingle();
          
          if (profile) {
            const isPremiumActive = profile.is_premium && 
              (!profile.premium_until || new Date(profile.premium_until) > new Date());
            setIsPaid(isPremiumActive);
          } else {
            setIsPaid(false);
          }
        }
      } catch (error) {
        console.error('Failed to check paid status:', error);
        if (mounted) setIsPaid(false);
      } finally {
        if (mounted) setChecking(false);
      }
    };

    checkPaidStatus();
    return () => { mounted = false; };
  }, [user]);

  return { isPaid, checking };
}
