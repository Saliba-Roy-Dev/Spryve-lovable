/**
 * User Preferences Management
 * Syncs UI preferences (theme, language, filters) to localStorage and optionally Supabase
 */

import { supabase } from "@/integrations/supabase/client";

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  language: string;
  filtersPrograms: Record<string, any>;
  filtersResources: Record<string, any>;
  viewMode: "comfortable" | "compact";
}

// Database row type (matches user_preferences table)
interface UserPreferencesRow {
  id: string;
  user_id: string | null;
  anon_id: string | null;
  theme: string;
  language: string;
  filters_programs: Record<string, any>;
  filters_resources: Record<string, any>;
  view_mode: string;
  updated_at: string;
}

const LOCAL_PREFS_KEY = "spryve_preferences";
const ANON_ID_KEY = "spryve_anon_id";

// Default preferences
export const defaultPreferences: UserPreferences = {
  theme: "system",
  language: "en",
  filtersPrograms: {},
  filtersResources: {},
  viewMode: "comfortable",
};

// Get anonymous ID (shared with consent system)
export function getAnonId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ANON_ID_KEY);
}

// Load preferences from localStorage
export function getLocalPreferences(): UserPreferences {
  if (typeof window === "undefined") return defaultPreferences;
  
  try {
    const stored = localStorage.getItem(LOCAL_PREFS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        ...defaultPreferences,
        ...parsed,
      };
    }
  } catch (e) {
    console.warn("Failed to parse local preferences:", e);
  }
  
  return defaultPreferences;
}

// Save preferences to localStorage
export function setLocalPreferences(prefs: Partial<UserPreferences>): UserPreferences {
  if (typeof window === "undefined") return defaultPreferences;
  
  const current = getLocalPreferences();
  const updated = { ...current, ...prefs };
  
  try {
    localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn("Failed to save local preferences:", e);
  }
  
  return updated;
}

// Load preferences from Supabase (for logged-in users)
export async function loadPreferencesFromSupabase(userId: string): Promise<UserPreferences | null> {
  try {
    const { data, error } = await (supabase
      .from("user_preferences" as any)
      .select("*")
      .eq("user_id", userId)
      .maybeSingle() as any);
    
    if (error) {
      console.error("Failed to load preferences from Supabase:", error);
      return null;
    }
    
    if (!data) return null;
    
    const row = data as UserPreferencesRow;
    
    return {
      theme: (row.theme as UserPreferences["theme"]) || defaultPreferences.theme,
      language: row.language || defaultPreferences.language,
      filtersPrograms: row.filters_programs || {},
      filtersResources: row.filters_resources || {},
      viewMode: (row.view_mode as UserPreferences["viewMode"]) || defaultPreferences.viewMode,
    };
  } catch (e) {
    console.error("Failed to load preferences from Supabase:", e);
    return null;
  }
}

// Save preferences to Supabase (for logged-in users)
export async function savePreferencesToSupabase(
  userId: string,
  prefs: Partial<UserPreferences>
): Promise<boolean> {
  try {
    const payload: Record<string, any> = {
      user_id: userId,
      updated_at: new Date().toISOString(),
    };
    
    if (prefs.theme !== undefined) payload.theme = prefs.theme;
    if (prefs.language !== undefined) payload.language = prefs.language;
    if (prefs.filtersPrograms !== undefined) payload.filters_programs = prefs.filtersPrograms;
    if (prefs.filtersResources !== undefined) payload.filters_resources = prefs.filtersResources;
    if (prefs.viewMode !== undefined) payload.view_mode = prefs.viewMode;
    
    // Check if user has existing preferences
    const { data: existing } = await (supabase
      .from("user_preferences" as any)
      .select("id")
      .eq("user_id", userId)
      .maybeSingle() as any);
    
    if (existing) {
      // Update existing
      const { error } = await (supabase
        .from("user_preferences" as any)
        .update(payload)
        .eq("user_id", userId) as any);
      
      if (error) {
        console.error("Failed to update preferences in Supabase:", error);
        return false;
      }
    } else {
      // Insert new
      const { error } = await (supabase
        .from("user_preferences" as any)
        .insert(payload) as any);
      
      if (error) {
        console.error("Failed to insert preferences in Supabase:", error);
        return false;
      }
    }
    
    return true;
  } catch (e) {
    console.error("Failed to save preferences to Supabase:", e);
    return false;
  }
}

// Migrate anonymous preferences to user on login
export async function migrateAnonPreferencesToUser(userId: string, anonId: string): Promise<void> {
  try {
    // Check if user already has preferences
    const { data: existingUser } = await (supabase
      .from("user_preferences" as any)
      .select("id")
      .eq("user_id", userId)
      .maybeSingle() as any);
    
    if (existingUser) return; // User already has preferences
    
    // Check for anonymous preferences
    const { data: anonPrefs } = await (supabase
      .from("user_preferences" as any)
      .select("*")
      .eq("anon_id", anonId)
      .is("user_id", null)
      .maybeSingle() as any);
    
    if (anonPrefs) {
      const row = anonPrefs as UserPreferencesRow;
      // Create user preferences from anon
      await (supabase.from("user_preferences" as any).insert({
        user_id: userId,
        anon_id: anonId,
        theme: row.theme,
        language: row.language,
        filters_programs: row.filters_programs,
        filters_resources: row.filters_resources,
        view_mode: row.view_mode,
      }) as any);
    } else {
      // Migrate from localStorage
      const localPrefs = getLocalPreferences();
      await (supabase.from("user_preferences" as any).insert({
        user_id: userId,
        theme: localPrefs.theme,
        language: localPrefs.language,
        filters_programs: localPrefs.filtersPrograms,
        filters_resources: localPrefs.filtersResources,
        view_mode: localPrefs.viewMode,
      }) as any);
    }
  } catch (e) {
    console.error("Failed to migrate anonymous preferences:", e);
  }
}
