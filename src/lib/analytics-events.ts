import { supabase } from "@/integrations/supabase/client";

const ANON_ID_KEY = "spryve_anon_id";
const LOCAL_CONSENT_KEY = "spryve_consent";

// Get anonymous ID
function getAnonId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ANON_ID_KEY);
}

// Check if analytics consent is given
function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  
  try {
    const stored = localStorage.getItem(LOCAL_CONSENT_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return !!parsed.analytics;
    }
  } catch {
    // Invalid JSON
  }
  return false;
}

// Event types for type safety
export type AnalyticsEventName =
  | "page_view"
  | "filter_used"
  | "sort_changed"
  | "pagination_clicked"
  | "cta_click"
  | "newsletter_opened"
  | "program_viewed"
  | "resource_viewed"
  | "favorite_added"
  | "favorite_removed"
  | "search_performed"
  | "language_changed"
  | "theme_changed";

export interface AnalyticsEventMeta {
  filter?: string;
  value?: string;
  sort?: string;
  page?: number;
  cta?: string;
  program_id?: string;
  resource_id?: string;
  search_term?: string;
  language?: string;
  theme?: string;
  [key: string]: string | number | boolean | undefined;
}

/**
 * Log a privacy-safe analytics event
 * Only logs if user has given analytics consent
 */
export async function logEvent(
  eventName: AnalyticsEventName,
  meta: AnalyticsEventMeta = {}
): Promise<void> {
  // Check consent before logging
  if (!hasAnalyticsConsent()) {
    return;
  }

  try {
    const { data: { user } } = await supabase.auth.getUser();
    const anonId = getAnonId();
    const path = typeof window !== "undefined" ? window.location.pathname : "";

    // Sanitize meta to remove any potential PII
    const sanitizedMeta = sanitizeMeta(meta);

    const payload: {
      event_name: string;
      path: string;
      meta: Record<string, unknown>;
      user_id?: string;
      anon_id?: string;
    } = {
      event_name: eventName,
      path,
      meta: sanitizedMeta,
    };

    if (user?.id) {
      payload.user_id = user.id;
    } else if (anonId) {
      payload.anon_id = anonId;
    }

    await supabase.from("user_analytics_events").insert(payload as any);
  } catch (error) {
    console.error("Failed to log analytics event:", error);
  }
}

/**
 * Sanitize meta object to remove potential PII
 */
function sanitizeMeta(meta: AnalyticsEventMeta): Record<string, unknown> {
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
 * Track page view (convenience function)
 */
export function trackPageView(path?: string): void {
  logEvent("page_view", path ? { value: path } : {});
}

/**
 * Track CTA click
 */
export function trackCTAClick(ctaName: string): void {
  logEvent("cta_click", { cta: ctaName });
}

/**
 * Track filter usage
 */
export function trackFilterUsed(filterName: string, filterValue: string): void {
  logEvent("filter_used", { filter: filterName, value: filterValue });
}

/**
 * Track sort change
 */
export function trackSortChanged(sortValue: string): void {
  logEvent("sort_changed", { sort: sortValue });
}

/**
 * Track pagination click
 */
export function trackPaginationClick(page: number): void {
  logEvent("pagination_clicked", { page });
}

/**
 * Track search
 */
export function trackSearch(term: string): void {
  // Don't log the actual search term for privacy, just that a search occurred
  logEvent("search_performed", { value: term.length > 0 ? "has_term" : "empty" });
}

/**
 * Track language change
 */
export function trackLanguageChange(language: string): void {
  logEvent("language_changed", { language });
}

/**
 * Track theme change
 */
export function trackThemeChange(theme: string): void {
  logEvent("theme_changed", { theme });
}
