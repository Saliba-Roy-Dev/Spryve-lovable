import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Bug, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useIsPaid } from "@/hooks/useIsPaid";
import { Button } from "@/components/ui/button";

interface DataDebugBannerProps {
  fetchError: string | null;
  fetchCompleted: boolean;
  itemCount: number;
  pageName: string;
  /** Additional debug info for the overlay */
  debugInfo?: {
    subscriptionSource?: string;
    subscriptionStatus?: string;
    queryFilters?: string;
    rpcName?: string;
  };
}

/**
 * Shows a debug banner for admins when data fetch fails or returns unexpected results.
 * For non-admins, shows a generic error message when fetch fails.
 * In dev mode, shows an expandable debug overlay with detailed diagnostics.
 */
export function DataDebugBanner({ fetchError, fetchCompleted, itemCount, pageName, debugInfo }: DataDebugBannerProps) {
  const { user, loading: authLoading, profile } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { isPaid, checking: checkingPaid } = useIsPaid();
  const [expanded, setExpanded] = useState(false);

  // Only show debug overlay for admins — never for regular users, even in dev mode
  const showDevOverlay = isAdmin;

  // Non-admin: show simple error banner if fetch failed
  if (!showDevOverlay && fetchError) {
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

  // Show dev overlay for admins/dev mode
  if (!showDevOverlay) return null;

  // Always show if there's an error; otherwise show collapsed toggle
  const hasIssue = !!fetchError || (fetchCompleted && itemCount === 0);

  return (
    <div className="mb-6">
      {/* Toggle button - always visible for admins/dev */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setExpanded(!expanded)}
        className={`text-xs font-mono gap-1 ${hasIssue ? 'text-amber-500' : 'text-muted-foreground'}`}
      >
        <Bug className="h-3 w-3" />
        Debug ({pageName})
        {hasIssue && <AlertTriangle className="h-3 w-3 text-amber-500" />}
        {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </Button>

      {expanded && (
        <Alert className={`mt-2 ${hasIssue ? 'border-amber-500/50 bg-amber-500/10' : 'border-muted bg-muted/30'}`}>
          <Bug className="h-4 w-4 text-amber-500" />
          <AlertTitle className="text-amber-500 text-sm">Debug Overlay — {pageName}</AlertTitle>
          <AlertDescription className="text-xs font-mono space-y-1 mt-2">
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <div>authReady:</div>
              <div className={!authLoading ? 'text-green-500' : 'text-red-500'}>{String(!authLoading)}</div>
              
              <div>session.user.id:</div>
              <div>{user?.id ? `…${user.id.slice(-6)}` : 'null'}</div>
              
              <div>profileLoaded:</div>
              <div className={profile ? 'text-green-500' : 'text-amber-500'}>{String(!!profile)}</div>
              
              <div>subscriptionSource:</div>
              <div>{debugInfo?.subscriptionSource || 'profiles+subscriptions'}</div>
              
              <div>subscriptionStatus:</div>
              <div>{debugInfo?.subscriptionStatus || (checkingPaid ? 'checking…' : isPaid ? 'paid' : 'free')}</div>
              
              <div>isPaidComputed:</div>
              <div className={isPaid ? 'text-green-500' : 'text-muted-foreground'}>{String(isPaid)}</div>
              
              <div>accessLoading:</div>
              <div className={checkingPaid ? 'text-amber-500' : 'text-green-500'}>{String(checkingPaid)}</div>
              
              <div>rpcUsed:</div>
              <div>{debugInfo?.rpcName || 'unknown'}</div>
              
              <div>queryFilters:</div>
              <div className="col-span-2 break-all">{debugInfo?.queryFilters || 'server-side (RPC)'}</div>
              
              <div>responseCount:</div>
              <div className={itemCount === 0 && fetchCompleted ? 'text-amber-500 font-bold' : ''}>{itemCount}</div>
              
              {fetchError && (
                <>
                  <div>error:</div>
                  <div className="text-destructive col-span-1 break-all">{fetchError}</div>
                </>
              )}
            </div>
            
            {fetchCompleted && itemCount === 0 && !fetchError && (
              <div className="mt-2 p-2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400">
                ⚠ Request succeeded but returned 0 rows. Check: subscription status reads as "{isPaid ? 'paid' : 'free'}", 
                RPC filters by tier server-side. If paid content exists but user is free, this is expected.
              </div>
            )}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
