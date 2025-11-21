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
        // Check for active subscription and/or premium profile
        const now = new Date();

        const [subscriptionResult, profileResult] = await Promise.all([
          supabase
            .from('subscriptions')
            .select('status, next_billing_at')
            .eq('user_id', user.id)
            .order('next_billing_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from('profiles')
            .select('is_premium, premium_until')
            .eq('id', user.id)
            .maybeSingle(),
        ]);

        const { data: subscription, error: subError } = subscriptionResult;
        const { data: profile, error: profileError } = profileResult;

        let hasActiveSubscription = false;
        if (!subError && subscription) {
          const isActive = ['active', 'trialing'].includes(subscription.status);
          const notExpired = subscription.next_billing_at
            ? new Date(subscription.next_billing_at) > now
            : true;
          hasActiveSubscription = isActive && notExpired;
        }

        let hasPremiumProfile = false;
        if (!profileError && profile) {
          const premiumNotExpired = profile.premium_until
            ? new Date(profile.premium_until) > now
            : true;
          hasPremiumProfile = !!profile.is_premium && premiumNotExpired;
        }

        if (mounted) {
          setIsPaid(hasActiveSubscription || hasPremiumProfile);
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
