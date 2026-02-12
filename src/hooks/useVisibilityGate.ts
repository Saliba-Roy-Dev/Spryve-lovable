import { useIsAdmin } from "./useIsAdmin";
import { useIsPaid } from "./useIsPaid";
import { useAdminPreview } from "@/contexts/AdminPreviewContext";

type Tier = 'free' | 'paid' | 'both' | 'free_paid';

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
        // Simulate paid user: show free + paid content (paid users see everything except private)
        return normalizedTier === 'paid' || normalizedTier === 'both' || normalizedTier === 'free_paid' || normalizedTier === 'free';
      }
      // free_paid mode: simulate free user — show free content only
      return normalizedTier === 'free_paid' || normalizedTier === 'free' || normalizedTier === 'both';
    }

    // Paid users see ALL public content PLUS paid-exclusive content
    if (isPaid) {
      return normalizedTier === 'paid' || normalizedTier === 'both' || normalizedTier === 'free_paid' || normalizedTier === 'free';
    }

    // Free users see free content only
    return normalizedTier === 'free_paid' || normalizedTier === 'free' || normalizedTier === 'both';
  };

  const filterContent = <T extends ContentItem>(items: T[]): T[] => {
    return items.filter(item => canViewContent(item.tier));
  };

  // For admins: should they see payment gates?
  const shouldShowPaymentGate = !isAdmin && !isPaid;

  return { canViewContent, filterContent, shouldShowPaymentGate, isAdmin };
}
