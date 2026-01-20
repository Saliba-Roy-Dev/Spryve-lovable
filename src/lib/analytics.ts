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

// Track page view - user_id is automatically determined from authenticated session
export async function trackPageView(
  pagePath: string,
  referrer?: string,
  durationMs?: number
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from("analytics_events").insert({
      user_id: user?.id || null,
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

// Track click event - user_id is automatically determined from authenticated session
export async function trackClick(
  elementId: string,
  pagePath: string
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from("analytics_events").insert({
      user_id: user?.id || null,
      session_id: getSessionId(),
      event_type: "click",
      page_path: pagePath,
      element_id: elementId,
    });
  } catch (error) {
    console.error("Failed to track click:", error);
  }
}
