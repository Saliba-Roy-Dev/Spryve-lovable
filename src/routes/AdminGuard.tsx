import { ReactNode, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminGuard({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { isAdmin, checking } = useIsAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (!checking) {
      if (!user || !isAdmin) {
        navigate("/", { replace: true });
      }
    }
  }, [checking, user, isAdmin, navigate]);

  if (checking) {
    return (
      <div className="w-full py-16 text-center text-sm text-muted-foreground">
        Checking access…
      </div>
    );
  }
  return <>{children}</>;
}
