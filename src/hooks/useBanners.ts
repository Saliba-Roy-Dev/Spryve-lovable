import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type Banner = Database['public']['Tables']['banners']['Row'];

const DEV = import.meta.env.DEV;

export interface UseBannersOptions {
  /** 'admin' = waits for session before querying; 'public' = queries immediately as anon */
  scope: 'admin' | 'public';
  type?: 'partner' | 'program' | 'category';
  activeOnly?: boolean;
  limit?: number;
}

export interface UseBannersResult {
  data: Banner[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  /** true ONLY when query succeeded and returned 0 rows */
  isEmpty: boolean;
  /** true while session resolution is still in flight (admin only) */
  isSessionPending: boolean;
  refetch: () => void;
}

export function useBanners({
  scope,
  type,
  activeOnly,
  limit,
}: UseBannersOptions): UseBannersResult {
  const [data, setData] = useState<Banner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isEmpty, setIsEmpty] = useState(false);
  const [isSessionPending, setIsSessionPending] = useState(scope === 'admin');
  const [sessionResolved, setSessionResolved] = useState(scope === 'public');
  const [hasSession, setHasSession] = useState(false);
  const fetchVersion = useRef(0);

  const fetch = useCallback(async () => {
    // For admin scope: don't query until session is resolved
    if (scope === 'admin' && !sessionResolved) return;
    // For admin scope: if no session after resolution, don't query
    if (scope === 'admin' && !hasSession) {
      setIsLoading(false);
      return;
    }

    const version = ++fetchVersion.current;

    setIsLoading(true);
    setIsError(false);
    setError(null);
    setIsEmpty(false);

    try {
      let query = supabase
        .from('banners')
        .select('*')
        .order('priority', { ascending: true })
        .order('id', { ascending: true });

      if (type) query = query.eq('type', type);
      if (activeOnly === true) query = query.eq('is_active', true);
      if (limit) query = query.limit(limit);

      if (DEV) {
        console.log('[useBanners] Fetching', { scope, type, activeOnly, limit });
      }

      const { data: rows, error: qError } = await query;

      // Discard stale responses
      if (version !== fetchVersion.current) return;

      if (qError) throw new Error(qError.message);

      if (DEV) {
        console.log('[useBanners] Fetched', rows?.length ?? 0, 'rows');
      }

      setData(rows ?? []);
      setIsEmpty((rows ?? []).length === 0);
    } catch (err: any) {
      if (version !== fetchVersion.current) return;
      if (DEV) console.error('[useBanners] Error:', err);
      setIsError(true);
      setError(err instanceof Error ? err : new Error(String(err)));
      setData([]);
      setIsEmpty(false);
    } finally {
      if (version === fetchVersion.current) setIsLoading(false);
    }
  }, [scope, type, activeOnly, limit, sessionResolved, hasSession]);

  // Resolve session once for admin scope
  useEffect(() => {
    if (scope === 'public') {
      setSessionResolved(true);
      return;
    }

    // Get current session immediately
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (DEV) {
        console.log('[useBanners] Session resolved, user:', session?.user?.id ?? 'none');
      }
      setHasSession(!!session);
      setSessionResolved(true);
      setIsSessionPending(false);
    });

    // Listen for auth changes (handles login after page load)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (DEV) {
        console.log('[useBanners] Auth changed, user:', session?.user?.id ?? 'none');
      }
      setHasSession(!!session);
      setSessionResolved(true);
      setIsSessionPending(false);
    });

    return () => subscription.unsubscribe();
  }, [scope]);

  // Trigger fetch whenever dependencies change
  useEffect(() => {
    fetch();
  }, [fetch]);

  return {
    data,
    isLoading,
    isError,
    error,
    isEmpty,
    isSessionPending,
    refetch: fetch,
  };
}
