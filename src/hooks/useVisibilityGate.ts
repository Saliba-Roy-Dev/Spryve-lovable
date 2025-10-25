import { useIsAdmin } from "./useIsAdmin";
import { useIsPaid } from "./useIsPaid";
import { useAdminPreview } from "@/contexts/AdminPreviewContext";

type Tier = 'free_paid' | 'paid';

export function useVisibilityGate() {
  const { isAdmin } = useIsAdmin();
  const { isPaid } = useIsPaid();
  const { previewMode } = useAdminPreview();

  const canViewContent = (tier: Tier | null | undefined): boolean => {
    // If admin, use preview mode to determine visibility
    if (isAdmin) {
      if (previewMode === 'paid') {
        return tier === 'paid';
      }
      // free_paid mode shows everything
      return true;
    }

    // For regular users, check their subscription
    const normalizedTier = tier || 'free_paid';
    
    if (normalizedTier === 'free_paid') {
      return true; // Available to everyone
    }
    
    if (normalizedTier === 'paid') {
      return isPaid; // Only for paid users
    }

    return true; // Default to showing
  };

  return { canViewContent };
}
