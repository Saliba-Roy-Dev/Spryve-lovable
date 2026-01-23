/**
 * usePreferences Hook
 * Manages UI preferences with localStorage and optional Supabase sync
 * Only syncs when user has given preferences consent
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useConsent } from "@/contexts/ConsentContext";
import {
  UserPreferences,
  defaultPreferences,
  getLocalPreferences,
  setLocalPreferences,
  loadPreferencesFromSupabase,
  savePreferencesToSupabase,
  migrateAnonPreferencesToUser,
  getAnonId,
} from "@/lib/user-preferences";

export function usePreferences() {
  const { user } = useAuth();
  const { hasConsent, anonId } = useConsent();
  const [preferences, setPreferencesState] = useState<UserPreferences>(defaultPreferences);
  const [isLoading, setIsLoading] = useState(true);
  const [isSynced, setIsSynced] = useState(false);

  // Check if user has preferences consent
  const hasPreferencesConsent = useMemo(() => hasConsent("preferences"), [hasConsent]);

  // Load preferences on mount and when user/consent changes
  useEffect(() => {
    loadPreferences();
  }, [user?.id, hasPreferencesConsent]);

  // Migrate anonymous preferences on login
  useEffect(() => {
    if (user?.id && hasPreferencesConsent) {
      const storedAnonId = anonId || getAnonId();
      if (storedAnonId) {
        migrateAnonPreferencesToUser(user.id, storedAnonId);
      }
    }
  }, [user?.id, hasPreferencesConsent, anonId]);

  const loadPreferences = async () => {
    setIsLoading(true);
    
    try {
      // Always start with local preferences for fast hydration
      const localPrefs = getLocalPreferences();
      setPreferencesState(localPrefs);

      // If user has preferences consent and is logged in, sync from Supabase
      if (hasPreferencesConsent && user?.id) {
        const supabasePrefs = await loadPreferencesFromSupabase(user.id);
        if (supabasePrefs) {
          setPreferencesState(supabasePrefs);
          // Also update local storage to keep in sync
          setLocalPreferences(supabasePrefs);
          setIsSynced(true);
        }
      }
    } catch (e) {
      console.error("Failed to load preferences:", e);
    } finally {
      setIsLoading(false);
    }
  };

  // Update a single preference
  const setPreference = useCallback(
    async <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
      const update = { [key]: value } as Partial<UserPreferences>;
      
      setPreferencesState((prev: UserPreferences) => ({ ...prev, ...update }));
      
      // Only save if user has preferences consent
      if (!hasPreferencesConsent) return;
      
      // Save to localStorage
      setLocalPreferences(update);
      
      // Sync to Supabase if logged in
      if (user?.id) {
        await savePreferencesToSupabase(user.id, update);
        setIsSynced(true);
      }
    },
    [hasPreferencesConsent, user?.id]
  );

  // Update multiple preferences at once
  const setPreferences = useCallback(
    async (updates: Partial<UserPreferences>) => {
      setPreferencesState((prev: UserPreferences) => ({ ...prev, ...updates }));
      
      // Only save if user has preferences consent
      if (!hasPreferencesConsent) return;
      
      // Save to localStorage
      setLocalPreferences(updates);
      
      // Sync to Supabase if logged in
      if (user?.id) {
        await savePreferencesToSupabase(user.id, updates);
        setIsSynced(true);
      }
    },
    [hasPreferencesConsent, user?.id]
  );

  // Save current program filters
  const saveProgramFilters = useCallback(
    async (filters: Record<string, any>) => {
      await setPreference("filtersPrograms", filters);
    },
    [setPreference]
  );

  // Save current resource filters
  const saveResourceFilters = useCallback(
    async (filters: Record<string, any>) => {
      await setPreference("filtersResources", filters);
    },
    [setPreference]
  );

  // Get saved program filters
  const getProgramFilters = useCallback(() => {
    return preferences.filtersPrograms;
  }, [preferences.filtersPrograms]);

  // Get saved resource filters
  const getResourceFilters = useCallback(() => {
    return preferences.filtersResources;
  }, [preferences.filtersResources]);

  return {
    preferences,
    isLoading,
    isSynced,
    hasPreferencesConsent,
    setPreference,
    setPreferences,
    saveProgramFilters,
    saveResourceFilters,
    getProgramFilters,
    getResourceFilters,
  };
}
