import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AdminRole, getPermissions, AdminPermissions } from "@/lib/permissions";

/**
 * Hook to get the current user's admin role and permissions
 */
export function useAdminRole() {
  const { user } = useAuth();
  const [role, setRole] = useState<AdminRole | null>(null);
  const [permissions, setPermissions] = useState<AdminPermissions>(getPermissions());
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function fetchAdminRole() {
      setChecking(true);

      if (!user?.id) {
        if (mounted) {
          setRole(null);
          setPermissions(getPermissions());
          setChecking(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase
          .from('admin_users')
          .select('role')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) {
          console.error('Failed to fetch admin role:', error);
        }

        if (mounted) {
          const adminRole = data?.role as AdminRole | null;
          setRole(adminRole);
          setPermissions(getPermissions(adminRole || undefined));
          setChecking(false);
        }
      } catch (error) {
        console.error('Error fetching admin role:', error);
        if (mounted) {
          setRole(null);
          setPermissions(getPermissions());
          setChecking(false);
        }
      }
    }

    fetchAdminRole();

    return () => {
      mounted = false;
    };
  }, [user?.id]);

  return { role, permissions, checking, isAdmin: !!role };
}
