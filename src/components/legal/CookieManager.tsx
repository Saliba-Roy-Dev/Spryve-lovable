import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { openCookieSettings } from "@/lib/cookies/events";
import {
  onCookiePrefsReady,
  _resolveCookiePrefsReady,
  initAnalytics,
  initMarketing,
  disableAnalytics,
  disableMarketing,
} from "@/lib/cookies/prefs";

/**
 * CookieManager handles:
 * 1. Deep link support (/cookie-settings)
 * 2. Analytics/marketing initialization based on consent
 * 3. Dynamic preference changes
 */
export default function CookieManager() {
  const location = useLocation();
  const navigate = useNavigate();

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

  return null;
}
