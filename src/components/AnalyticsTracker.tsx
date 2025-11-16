import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { trackPageView } from "@/lib/analytics";

export function AnalyticsTracker({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { user } = useAuth();
  const startTimeRef = useRef<number>(Date.now());
  const previousPathRef = useRef<string>(location.pathname);

  useEffect(() => {
    const currentPath = location.pathname;
    const previousPath = previousPathRef.current;
    const startTime = startTimeRef.current;

    // Track duration for previous page if path changed
    if (previousPath !== currentPath && previousPath) {
      const durationMs = Date.now() - startTime;
      trackPageView(previousPath, user?.id, undefined, durationMs);
    }

    // Track new page view
    trackPageView(currentPath, user?.id);

    // Update refs for next navigation
    previousPathRef.current = currentPath;
    startTimeRef.current = Date.now();
  }, [location.pathname, user?.id]);

  // Track duration on unmount
  useEffect(() => {
    return () => {
      const durationMs = Date.now() - startTimeRef.current;
      trackPageView(location.pathname, user?.id, undefined, durationMs);
    };
  }, []);

  return <>{children}</>;
}
