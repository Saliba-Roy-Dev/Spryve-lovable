import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { openCookieSettings } from "@/lib/cookies/events";
import {
  getCookiePrefs,
  onCookiePrefsReady,
  _resolveCookiePrefsReady,
  initAnalytics,
  initMarketing,
  disableAnalytics,
  disableMarketing,
} from "@/lib/cookies/prefs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

/**
 * CookieManager handles:
 * 1. Deep link support (/cookie-settings)
 * 2. Analytics/marketing initialization based on consent
 * 3. Syncing preferences with Supabase when user is authenticated
 */
export default function CookieManager() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Handle deep link to /cookie-settings
  useEffect(() => {
    if (location.pathname === "/cookie-settings") {
      openCookieSettings();
      navigate("/", { replace: true });
    }
  }, [location.pathname, navigate]);

  // Initialize preferences on mount
  useEffect(() => {
    _resolveCookiePrefsReady();

    // Initialize analytics/marketing based on current consent
    onCookiePrefsReady((prefs) => {
      if (prefs.analytics) initAnalytics();
      if (prefs.marketing) initMarketing();
    });

    // Listen for preference changes
    const handlePrefsChanged = (e: Event) => {
      const customEvent = e as CustomEvent;
      const prefs = customEvent.detail;
      
      if (!prefs.analytics) disableAnalytics();
      if (!prefs.marketing) disableMarketing();
      
      if (prefs.analytics) initAnalytics();
      if (prefs.marketing) initMarketing();
    };

    window.addEventListener("cookie-prefs-changed", handlePrefsChanged);
    return () => window.removeEventListener("cookie-prefs-changed", handlePrefsChanged);
  }, []);

  // Sync with Supabase when user logs in
  useEffect(() => {
    if (!user) return;

    const syncPreferences = async () => {
      try {
        // Try to fetch existing preferences from Supabase
        const { data, error } = await supabase
          .from("cookie_prefs")
          .select("analytics, marketing, updated_at")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error) {
          console.error("Failed to fetch cookie preferences:", error);
          return;
        }

        // If server has preferences, use them
        if (data) {
          const localPrefs = getCookiePrefs();
          const serverUpdatedAt = new Date(data.updated_at).getTime();
          const localUpdatedAt = new Date(localPrefs.updatedAt).getTime();

          // Use server preferences if they're newer
          if (serverUpdatedAt > localUpdatedAt) {
            const { setCookiePrefs } = await import("@/lib/cookies/prefs");
            setCookiePrefs({
              analytics: data.analytics,
              marketing: data.marketing,
            });
          }
        }
      } catch (err) {
        console.error("Error syncing cookie preferences:", err);
      }
    };

    syncPreferences();
  }, [user]);

  return null;
}
