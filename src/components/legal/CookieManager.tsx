import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { openCookieSettings } from "@/lib/cookies/events";
import {
  onCookiePrefsReady,
  initAnalytics,
  initMarketing,
  disableAnalytics,
  disableMarketing,
  _resolveCookiePrefsReady,
} from "@/lib/cookies/prefs";

/**
 * Global cookie manager component
 * - Handles deep links to /cookie-settings
 * - Initializes analytics/marketing based on consent
 * - Syncs preferences with Supabase when authenticated
 */
export default function CookieManager() {
  const location = useLocation();

  // Handle deep link to /cookie-settings
  useEffect(() => {
    if (location.pathname === "/cookie-settings") {
      openCookieSettings();
    }
  }, [location.pathname]);

  // Initialize analytics/marketing on mount
  useEffect(() => {
    // Resolve cookie prefs as ready immediately (localStorage only for now)
    _resolveCookiePrefsReady();

    onCookiePrefsReady((prefs) => {
      if (prefs.analytics) initAnalytics();
      if (prefs.marketing) initMarketing();
    });

    // Listen for preference changes
    const handler = (e: Event) => {
      const prefs = (e as CustomEvent).detail;
      if (!prefs.analytics) disableAnalytics();
      if (!prefs.marketing) disableMarketing();
      if (prefs.analytics) initAnalytics();
      if (prefs.marketing) initMarketing();
    };

    window.addEventListener("cookie-prefs-changed", handler);
    return () => window.removeEventListener("cookie-prefs-changed", handler);
  }, []);

  return null;
}
