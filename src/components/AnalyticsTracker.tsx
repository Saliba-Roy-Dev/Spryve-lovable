import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { trackPageView } from "@/lib/analytics";

export function AnalyticsTracker({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const previousPathRef = useRef<string | null>(null);

  useEffect(() => {
    const currentPath = location.pathname;
    
    // Only track if path actually changed
    if (previousPathRef.current !== currentPath) {
      trackPageView(currentPath);
      previousPathRef.current = currentPath;
    }
  }, [location.pathname]);

  return <>{children}</>;
}
