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
        // Check profile's is_premium flag
        const { data, error } = await supabase
          .from('profiles')
          .select('is_premium, premium_until')
          .eq('id', user.id)
          .maybeSingle();

        if (mounted && !error && data) {
          // Check if premium and not expired
          const isPremiumActive = data.is_premium && 
            (!data.premium_until || new Date(data.premium_until) > new Date());
          setIsPaid(isPremiumActive);
        } else if (mounted) {
          setIsPaid(false);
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
