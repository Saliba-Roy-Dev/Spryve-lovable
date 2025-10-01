import { useEffect, useState } from "react";
import { isAdminUser } from "@/lib/isAdmin";
import { useAuth } from "@/contexts/AuthContext";

export function useIsAdmin() {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setChecking(true);
      const ok = await isAdminUser(user?.id);
      if (mounted) {
        setIsAdmin(ok);
        setChecking(false);
      }
    })();
    return () => { mounted = false; };
  }, [user?.id]);

  return { isAdmin, checking };
}
