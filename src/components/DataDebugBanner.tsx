import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Bug } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useIsPaid } from "@/hooks/useIsPaid";

interface DataDebugBannerProps {
  fetchError: string | null;
  fetchCompleted: boolean;
  itemCount: number;
  pageName: string;
}

/**
 * Shows a debug banner for admins when data fetch fails or returns unexpected results.
 * For non-admins, shows a generic error message when fetch fails.
 */
export function DataDebugBanner({ fetchError, fetchCompleted, itemCount, pageName }: DataDebugBannerProps) {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { isPaid } = useIsPaid();

  // Non-admin: show simple error banner if fetch failed
  if (!isAdmin && fetchError) {
    return (
      <Alert variant="destructive" className="mb-6">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Failed to load data</AlertTitle>
        <AlertDescription>
          Something went wrong while loading {pageName}. Please try refreshing the page.
        </AlertDescription>
      </Alert>
    );
  }

  // Admin-only debug panel: show on error OR on unexpected empty result
  if (!isAdmin) return null;
  if (!fetchError && !(fetchCompleted && itemCount === 0)) return null;

  return (
    <Alert className="mb-6 border-amber-500/50 bg-amber-500/10">
      <Bug className="h-4 w-4 text-amber-500" />
      <AlertTitle className="text-amber-500">Data Debug ({pageName})</AlertTitle>
      <AlertDescription className="text-xs font-mono space-y-1 mt-2">
        <div>sessionReady: {String(!authLoading)}</div>
        <div>userId: {user?.id ? `${user.id.slice(0, 8)}…` : "null"}</div>
        <div>isPaid: {String(isPaid)}</div>
        <div>itemCount: {itemCount}</div>
        {fetchError && <div className="text-destructive">error: {fetchError}</div>}
      </AlertDescription>
    </Alert>
  );
}
