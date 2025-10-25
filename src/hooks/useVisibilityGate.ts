import { useIsAdmin } from "./useIsAdmin";
import { useIsPaid } from "./useIsPaid";
import { useAdminPreview } from "@/contexts/AdminPreviewContext";

type Tier = 'free_paid' | 'paid';

export interface ContentItem {
  tier?: Tier | null;
}

export function useVisibilityGate() {
  const { isAdmin } = useIsAdmin();
  const { isPaid } = useIsPaid();
  const { previewMode } = useAdminPreview();

  const canViewContent = (tier: Tier | null | undefined): boolean => {
    const normalizedTier = tier || 'free_paid';
    
    // If admin, use preview mode to determine visibility
    if (isAdmin) {
      if (previewMode === 'paid') {
        return normalizedTier === 'paid';
      }
      // free_paid mode shows only free_paid content (simulates free user)
      return normalizedTier === 'free_paid';
    }

    // For regular users, check their subscription
    if (normalizedTier === 'free_paid') {
      return true; // Available to everyone
    }
    
    if (normalizedTier === 'paid') {
      return isPaid; // Only for paid users
    }

    return true; // Default to showing
  };

  const filterContent = <T extends ContentItem>(items: T[]): T[] => {
    return items.filter(item => canViewContent(item.tier));
  };

  // For admins: should they see payment gates?
  const shouldShowPaymentGate = !isAdmin && !isPaid;

  return { canViewContent, filterContent, shouldShowPaymentGate, isAdmin };
}
