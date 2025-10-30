import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { openCookieSettings } from "@/lib/cookies/events";
import {
  getCookiePrefs,
  onCookiePrefsReady,
  initAnalytics,
  initMarketing,
  disableAnalytics,
  disableMarketing,
  _resolveCookiePrefsReady,
} from "@/lib/cookies/prefs";
import { supabase } from "@/integrations/supabase/client";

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
    const hydrateFromServer = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data, error } = await supabase
            .from("cookie_prefs")
            .select("analytics, marketing, updated_at")
            .eq("user_id", user.id)
            .maybeSingle();

          if (!error && data) {
            const { setCookiePrefs } = await import("@/lib/cookies/prefs");
            setCookiePrefs({
              analytics: data.analytics,
              marketing: data.marketing,
            });
          }
        }
      } catch (error) {
        console.error("Failed to hydrate cookie preferences:", error);
      }
      _resolveCookiePrefsReady();
    };

    hydrateFromServer();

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
