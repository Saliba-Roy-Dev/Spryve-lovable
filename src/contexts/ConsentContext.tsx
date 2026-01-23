import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

// Types
export interface ConsentState {
  necessary: boolean;
  preferences: boolean;
  analytics: boolean;
  consentVersion: string;
  consentedAt: string | null;
}

interface ConsentContextType {
  consent: ConsentState;
  hasConsented: boolean;
  isLoading: boolean;
  anonId: string;
  setConsent: (consent: Partial<Omit<ConsentState, "necessary" | "consentVersion">>) => Promise<void>;
  hasConsent: (category: keyof Omit<ConsentState, "consentVersion" | "consentedAt">) => boolean;
  acceptAll: () => Promise<void>;
  rejectNonEssential: () => Promise<void>;
}

const CONSENT_VERSION = "v1";
const ANON_ID_KEY = "spryve_anon_id";
const LOCAL_CONSENT_KEY = "spryve_consent";

// Default consent state
const defaultConsent: ConsentState = {
  necessary: true,
  preferences: false,
  analytics: false,
  consentVersion: CONSENT_VERSION,
  consentedAt: null,
};

const ConsentContext = createContext<ConsentContextType | undefined>(undefined);

// Generate or retrieve anonymous ID
function getOrCreateAnonId(): string {
  if (typeof window === "undefined") return "";
  
  let anonId = localStorage.getItem(ANON_ID_KEY);
  if (!anonId) {
    anonId = crypto.randomUUID();
    localStorage.setItem(ANON_ID_KEY, anonId);
  }
  return anonId;
}

// Get consent from localStorage
function getLocalConsent(): ConsentState | null {
  if (typeof window === "undefined") return null;
  
  try {
    const stored = localStorage.getItem(LOCAL_CONSENT_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        necessary: true,
        preferences: !!parsed.preferences,
        analytics: !!parsed.analytics,
        consentVersion: parsed.consentVersion || CONSENT_VERSION,
        consentedAt: parsed.consentedAt || null,
      };
    }
  } catch {
    // Invalid JSON
  }
  return null;
}

// Save consent to localStorage
function setLocalConsent(consent: ConsentState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(LOCAL_CONSENT_KEY, JSON.stringify(consent));
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [consent, setConsentState] = useState<ConsentState>(defaultConsent);
  const [hasConsented, setHasConsented] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [anonId] = useState(() => getOrCreateAnonId());

  // Load consent on mount and when user changes
  useEffect(() => {
    loadConsent();
  }, [user?.id]);

  // Migrate anonymous consent to user on login
  useEffect(() => {
    if (user?.id && anonId) {
      migrateAnonToUser();
    }
  }, [user?.id, anonId]);

  const loadConsent = async () => {
    setIsLoading(true);
    
    try {
      // First check localStorage for quick hydration
      const localConsent = getLocalConsent();
      if (localConsent) {
        setConsentState(localConsent);
        setHasConsented(true);
      }

      // Then try to fetch from database
      if (user?.id) {
        const { data } = await supabase
          .from("user_cookie_consents")
          .select("*")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (data) {
          const dbConsent: ConsentState = {
            necessary: data.necessary,
            preferences: data.preferences,
            analytics: data.analytics,
            consentVersion: data.consent_version,
            consentedAt: data.consented_at,
          };
          setConsentState(dbConsent);
          setHasConsented(true);
          setLocalConsent(dbConsent);
        }
      } else if (anonId) {
        // For anonymous users, check if we have stored consent
        const { data } = await supabase
          .from("user_cookie_consents")
          .select("*")
          .eq("anon_id", anonId)
          .is("user_id", null)
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (data) {
          const dbConsent: ConsentState = {
            necessary: data.necessary,
            preferences: data.preferences,
            analytics: data.analytics,
            consentVersion: data.consent_version,
            consentedAt: data.consented_at,
          };
          setConsentState(dbConsent);
          setHasConsented(true);
          setLocalConsent(dbConsent);
        }
      }
    } catch (error) {
      console.error("Failed to load consent:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const migrateAnonToUser = async () => {
    if (!user?.id || !anonId) return;

    try {
      // Check if user already has consent
      const { data: existingUserConsent } = await supabase
        .from("user_cookie_consents")
        .select("id")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();

      if (existingUserConsent) return; // User already has consent

      // Check for anonymous consent to migrate
      const { data: anonConsent } = await supabase
        .from("user_cookie_consents")
        .select("*")
        .eq("anon_id", anonId)
        .is("user_id", null)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (anonConsent) {
        // Create new consent for user with anon values
        await supabase.from("user_cookie_consents").insert({
          user_id: user.id,
          anon_id: anonId,
          necessary: anonConsent.necessary,
          preferences: anonConsent.preferences,
          analytics: anonConsent.analytics,
          consent_version: anonConsent.consent_version,
        });
      }

      // Also migrate analytics events
      await supabase
        .from("user_analytics_events")
        .update({ user_id: user.id })
        .eq("anon_id", anonId)
        .is("user_id", null);

    } catch (error) {
      console.error("Failed to migrate anonymous consent:", error);
    }
  };

  const setConsent = useCallback(async (updates: Partial<Omit<ConsentState, "necessary" | "consentVersion">>) => {
    const newConsent: ConsentState = {
      ...consent,
      ...updates,
      necessary: true,
      consentVersion: CONSENT_VERSION,
      consentedAt: new Date().toISOString(),
    };

    setConsentState(newConsent);
    setHasConsented(true);
    setLocalConsent(newConsent);

    // Dispatch event for other components
    window.dispatchEvent(new CustomEvent("consent-changed", { detail: newConsent }));

    // Save to database
    try {
      const payload = {
        necessary: newConsent.necessary,
        preferences: newConsent.preferences,
        analytics: newConsent.analytics,
        consent_version: newConsent.consentVersion,
        ...(user?.id ? { user_id: user.id } : { anon_id: anonId }),
      };

      if (user?.id) {
        // Upsert for authenticated users
        const { data: existing } = await supabase
          .from("user_cookie_consents")
          .select("id")
          .eq("user_id", user.id)
          .limit(1)
          .maybeSingle();

        if (existing) {
          await supabase
            .from("user_cookie_consents")
            .update(payload)
            .eq("user_id", user.id);
        } else {
          await supabase.from("user_cookie_consents").insert(payload);
        }
      } else {
        // Insert for anonymous users
        await supabase.from("user_cookie_consents").insert(payload);
      }
    } catch (error) {
      console.error("Failed to save consent to database:", error);
    }
  }, [consent, user?.id, anonId]);

  const hasConsentFn = useCallback((category: keyof Omit<ConsentState, "consentVersion" | "consentedAt">) => {
    return consent[category] === true;
  }, [consent]);

  const acceptAll = useCallback(async () => {
    await setConsent({ preferences: true, analytics: true });
  }, [setConsent]);

  const rejectNonEssential = useCallback(async () => {
    await setConsent({ preferences: false, analytics: false });
  }, [setConsent]);

  return (
    <ConsentContext.Provider
      value={{
        consent,
        hasConsented,
        isLoading,
        anonId,
        setConsent,
        hasConsent: hasConsentFn,
        acceptAll,
        rejectNonEssential,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const context = useContext(ConsentContext);
  if (!context) {
    throw new Error("useConsent must be used within a ConsentProvider");
  }
  return context;
}
