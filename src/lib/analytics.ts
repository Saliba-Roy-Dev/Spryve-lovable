import { supabase } from "@/integrations/supabase/client";

const SESSION_KEY = "ignitia_session_id";

// Get or create session ID
export function getSessionId(): string {
  let sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}

// Track page view
export async function trackPageView(
  pagePath: string,
  userId?: string,
  referrer?: string,
  durationMs?: number
) {
  try {
    await supabase.from("analytics_events").insert({
      user_id: userId || null,
      session_id: getSessionId(),
      event_type: "page_view",
      page_path: pagePath,
      referrer: referrer || document.referrer || null,
      duration_ms: durationMs || null,
    });
  } catch (error) {
    console.error("Failed to track page view:", error);
  }
}

// Track click event
export async function trackClick(
  elementId: string,
  pagePath: string,
  userId?: string
) {
  try {
    await supabase.from("analytics_events").insert({
      user_id: userId || null,
      session_id: getSessionId(),
      event_type: "click",
      page_path: pagePath,
      element_id: elementId,
    });
  } catch (error) {
    console.error("Failed to track click:", error);
  }
}
