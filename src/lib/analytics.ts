/**
 * Consent-Gated Analytics Module
 * Single source of truth for all analytics tracking
 * Respects user consent before logging any events
 * 
 * Performance optimizations:
 * - Deferred event processing using requestIdleCallback
 * - Batched consent checks
 * - Cached auth state
 */

import { supabase } from "@/integrations/supabase/client";

const SESSION_KEY = "spryve_session_id";
const ANON_ID_KEY = "spryve_anon_id";
const LOCAL_CONSENT_KEY = "spryve_consent";

// Cached values to avoid repeated localStorage reads
let cachedSessionId: string | null = null;
let cachedAnonId: string | null = null;
let cachedConsentStatus: boolean | null = null;
let consentCheckTimestamp = 0;
const CONSENT_CACHE_TTL = 5000; // 5 seconds

// Get or create session ID (cached)
export function getSessionId(): string {
  if (typeof window === "undefined") return "";
  
  if (cachedSessionId) return cachedSessionId;
  
  let sessionId = sessionStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, sessionId);
  }
  cachedSessionId = sessionId;
  return sessionId;
}

// Get anonymous ID (cached)
function getAnonId(): string | null {
  if (typeof window === "undefined") return null;
  
  if (cachedAnonId !== null) return cachedAnonId;
  
  cachedAnonId = localStorage.getItem(ANON_ID_KEY);
  return cachedAnonId;
}

// Check if analytics consent is given (cached with TTL)
function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  
  const now = Date.now();
  if (cachedConsentStatus !== null && (now - consentCheckTimestamp) < CONSENT_CACHE_TTL) {
    return cachedConsentStatus;
  }
  
  try {
    const stored = localStorage.getItem(LOCAL_CONSENT_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      cachedConsentStatus = !!parsed.analytics;
      consentCheckTimestamp = now;
      return cachedConsentStatus;
    }
  } catch {
    // Invalid JSON
  }
  
  cachedConsentStatus = false;
  consentCheckTimestamp = now;
  return false;
}

// Reset consent cache when consent changes
export function resetConsentCache(): void {
  cachedConsentStatus = null;
  consentCheckTimestamp = 0;
}

// Listen for consent changes
if (typeof window !== "undefined") {
  window.addEventListener("consent-changed", () => {
    resetConsentCache();
  });
}

// Meta object type - excludes PII
export interface AnalyticsMeta {
  filter_key?: string;
  filter_value?: string;
  cta_name?: string;
  sort?: string;
  page_number?: number;
  category?: string;
  industry?: string;
  type?: string;
  search_has_query?: boolean;
  program_id?: string;
  resource_id?: string;
  plan_id?: string;
  [key: string]: string | number | boolean | undefined;
}

// PII patterns to filter out
const piiPatterns = [
  /email/i,
  /name/i,
  /phone/i,
  /address/i,
  /password/i,
  /ssn/i,
  /credit/i,
  /card/i,
];

/**
 * Sanitize meta to remove potential PII
 */
function sanitizeMeta(meta: AnalyticsMeta): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  
  for (const [key, value] of Object.entries(meta)) {
    // Skip keys that might contain PII
    if (piiPatterns.some(pattern => pattern.test(key))) {
      continue;
    }
    
    // Skip undefined values
    if (value === undefined) continue;
    
    // Truncate long strings
    if (typeof value === "string" && value.length > 100) {
      sanitized[key] = value.substring(0, 100);
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
}

/**
 * Core logging function - checks consent before sending
 * Uses requestIdleCallback for deferred processing
 */
async function logEvent(
  eventName: string,
  path: string,
  meta: AnalyticsMeta = {}
): Promise<void> {
  // Check consent FIRST - no-op if not consented
  if (!hasAnalyticsConsent()) {
    return;
  }

  // Defer the actual logging to avoid blocking main thread
  const doLog = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const anonId = getAnonId();
      const sessionId = getSessionId();
      const sanitizedMeta = sanitizeMeta(meta);

      const payload: {
        event_name: string;
        path: string;
        meta: Record<string, unknown>;
        session_id?: string;
        user_id?: string;
        anon_id?: string;
      } = {
        event_name: eventName,
        path,
        meta: sanitizedMeta,
        session_id: sessionId,
      };

      if (user?.id) {
        payload.user_id = user.id;
      } else if (anonId) {
        payload.anon_id = anonId;
      }

      await supabase.from("user_analytics_events").insert(payload as any);
    } catch (error) {
      // Only log in development
      if (import.meta.env.DEV) {
        console.error("Failed to log analytics event:", error);
      }
    }
  };

  // Use requestIdleCallback if available for non-blocking execution
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => doLog(), { timeout: 5000 });
  } else {
    // Fallback to setTimeout for Safari
    setTimeout(doLog, 0);
  }
}

/**
 * Track page view
 * Call on page load and route changes
 */
export function trackPageView(path?: string, meta?: AnalyticsMeta): void {
  const currentPath = path || (typeof window !== "undefined" ? window.location.pathname : "");
  logEvent("page_view", currentPath, meta || {});
}

/**
 * Track filter usage
 * Call when user applies/changes a filter
 */
export function trackFilterUsed(
  page: string,
  filterKey: string,
  filterValue: string,
  meta?: AnalyticsMeta
): void {
  logEvent("filter_used", page, {
    filter_key: filterKey,
    filter_value: filterValue.length > 50 ? filterValue.substring(0, 50) : filterValue,
    ...meta,
  });
}

/**
 * Track CTA click
 * Call when user clicks important CTAs
 */
export function trackCTAClick(
  page: string,
  ctaName: string,
  meta?: AnalyticsMeta
): void {
  logEvent("cta_click", page, {
    cta_name: ctaName,
    ...meta,
  });
}

/**
 * Track search performed
 * Tracks that a search occurred, not the actual term (privacy)
 */
export function trackSearch(page: string, hasQuery: boolean): void {
  logEvent("search_performed", page, {
    search_has_query: hasQuery,
  });
}

/**
 * Track sort change
 */
export function trackSortChange(page: string, sortValue: string): void {
  logEvent("sort_changed", page, {
    sort: sortValue,
  });
}

/**
 * Track pagination
 */
export function trackPagination(page: string, pageNumber: number): void {
  logEvent("pagination_clicked", page, {
    page_number: pageNumber,
  });
}

/**
 * Track item view (program/resource detail)
 */
export function trackItemView(
  page: string,
  itemType: "program" | "resource",
  itemId: string
): void {
  logEvent("item_viewed", page, {
    [itemType === "program" ? "program_id" : "resource_id"]: itemId,
  });
}

/**
 * Track favorite action
 */
export function trackFavoriteAction(
  page: string,
  action: "add" | "remove",
  itemType: "program" | "resource",
  itemId: string
): void {
  logEvent(action === "add" ? "favorite_added" : "favorite_removed", page, {
    [itemType === "program" ? "program_id" : "resource_id"]: itemId,
  });
}

/**
 * Track theme change
 */
export function trackThemeChange(theme: string): void {
  logEvent("theme_changed", typeof window !== "undefined" ? window.location.pathname : "", {
    theme,
  });
}

/**
 * Track language change
 */
export function trackLanguageChange(language: string): void {
  logEvent("language_changed", typeof window !== "undefined" ? window.location.pathname : "", {
    language,
  });
}

// Legacy exports for backward compatibility
export async function trackClick(elementId: string, pagePath: string): Promise<void> {
  trackCTAClick(pagePath, elementId);
}