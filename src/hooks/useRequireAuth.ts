import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export function useRequireAuth() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const requireAuth = (options?: { next?: string }) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to continue your purchase.",
        variant: "default",
      });

      const nextUrl = options?.next || window.location.pathname;
      navigate(`/auth?next=${encodeURIComponent(nextUrl)}`);
      return false;
    }

    return true;
  };

  return { requireAuth, isAuthenticated: !!user };
}
