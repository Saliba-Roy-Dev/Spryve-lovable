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
        const { data, error } = await supabase.rpc('is_user_paid');
        if (mounted && !error) {
          setIsPaid(data || false);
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
