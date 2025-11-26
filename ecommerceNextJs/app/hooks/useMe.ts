'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchMe } from '@/services/client/meClient';
import { refreshAuth } from '@/services/client/authClient';
import type { User } from '@/types/User';

type MeState = {
  user: User | null;
  // Some backends also return a seller object alongside the user in /api/me
  seller?: Record<string, unknown> | null;
  loading: boolean;
  error: string | null;
};

// Shared cache (module scope) to deduplicate concurrent /api/me requests
let CACHED_USER: User | null = null;
let CACHED_SELLER: Record<string, unknown> | null | undefined = undefined;
let IN_FLIGHT: Promise<void> | null = null;
let LAST_FETCH_TS = 0;

export function useMe() {
  const [state, setState] = useState<MeState>({ user: null, loading: true, error: null });
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const lastLoadAtRef = useRef<number>(0);
  const lastUserRef = useRef<User | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      lastLoadAtRef.current = Date.now();
      const now = Date.now();
      // Reuse in-flight request if very recent
      if (IN_FLIGHT && now - LAST_FETCH_TS < 1500) {
        await IN_FLIGHT;
        setState({ user: CACHED_USER, seller: CACHED_SELLER ?? null, loading: false, error: null });
        return;
      }
      LAST_FETCH_TS = now;
      IN_FLIGHT = (async () => {
        let resJson = await fetchMe(controller.signal).catch((err) => {
          throw err;
        });
        // If backend reports unauthenticated, attempt a one-shot refresh and retry fetchMe
        try {
          const maybeStatus = (resJson && (resJson as any).status) || undefined;
          const noUser = !(resJson && (resJson as any).user);
          if (maybeStatus === 'unauthenticated' || noUser) {
            // Try refresh endpoint once
            try {
              await refreshAuth(controller.signal).catch(() => null);
              // Re-fetch /api/me after refresh
              resJson = await fetchMe(controller.signal).catch(() => resJson);
            } catch {
              // ignore refresh errors
            }
          }
        } catch {}
        const data = resJson as {
          ok?: boolean;
          user?: User;
          seller?: Record<string, unknown>;
          status?: string;
        };
        if ((data as any)?.status === 'unauthenticated' || !data?.user) {
          try {
            const cookieStr = typeof document !== 'undefined' ? document.cookie : '';
            const hasClientLogged = /(?:^|;\s*)logged_in=(?:1|true)\b/.test(cookieStr);
            if (lastUserRef.current && hasClientLogged) {
              CACHED_USER = lastUserRef.current;
              CACHED_SELLER = state.seller ?? null;
              return;
            }
          } catch {}
          CACHED_USER = null;
          CACHED_SELLER = null;
          return;
        }
        CACHED_USER = data.user ?? null;
        CACHED_SELLER = data.seller ?? null;
      })();
      await IN_FLIGHT;
      setState({ user: CACHED_USER, seller: CACHED_SELLER ?? null, loading: false, error: null });
    } catch (err: unknown) {
      if (typeof err === 'object' && err && (err as { name?: string }).name === 'AbortError') {
        // In React StrictMode dev, effects can run twice; ensure we don't leave the hook stuck in loading=true
        return;
      }
      const message =
        typeof err === 'object' && err && (err as { message?: string }).message
          ? (err as { message: string }).message
          : 'Failed to load user';
      setState({ user: null, loading: false, error: message });
    } finally {
      IN_FLIGHT = null;
      // Safety: ensure loading=false even if an unexpected early return occurred
      if (mountedRef.current) {
        setState((s) => (s.loading ? { ...s, loading: false } : s));
      }
    }
  }, []);

  useEffect(() => {
    if (CACHED_USER !== null || CACHED_SELLER !== undefined) {
      setState({ user: CACHED_USER, seller: CACHED_SELLER ?? null, loading: false, error: null });
    } else {
      load();
    }
    return () => abortRef.current?.abort();
  }, [load]);

  // On first mount, hydrate from bootstrap_profile or session_user cookie if present
  useEffect(() => {
    if (state.user) return;
    try {
      const cookieStr = typeof document !== 'undefined' ? document.cookie : '';
      const match = cookieStr
        .split(';')
        .map((s) => s.trim())
        .find((s) => s.startsWith('bootstrap_profile='));
      let userFromCookie: User | undefined;
      if (match) {
        const raw = decodeURIComponent(match.split('=')[1] || '');
        const parsed = JSON.parse(raw);
        userFromCookie = parsed?.user as User | undefined;
      } else {
        const match2 = cookieStr
          .split(';')
          .map((s) => s.trim())
          .find((s) => s.startsWith('session_user='));
        if (match2) {
          const raw2 = decodeURIComponent(match2.split('=')[1] || '');
          userFromCookie = JSON.parse(raw2) as User | undefined;
        }
      }
      if (userFromCookie) {
        setState({ user: userFromCookie, seller: null, loading: false, error: null });
        lastUserRef.current = userFromCookie;
        try { window.dispatchEvent(new CustomEvent('me-refreshed', { detail: { user: userFromCookie } })); } catch {}
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = useCallback(() => load(), [load]);
  // Throttle refresh calls to avoid rapid polling loops
  const refreshThrottled = useCallback(() => {
    const now = Date.now();
    if (now - lastLoadAtRef.current < 2500) {
      return; // skip refresh if last load was <2.5s ago
    }
    return load();
  }, [load]);

  // Listen for client-side me refresh events to update state without refetch
  useEffect(() => {
    const handler = (e: Event) => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const detail = (e as any)?.detail as { user?: User; seller?: Record<string, unknown> | null } | undefined;
        if (detail?.user) {
          setState({ user: detail.user, seller: detail.seller ?? null, loading: false, error: null });
          lastUserRef.current = detail.user;
        }
      } catch {}
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('me-refreshed', handler as EventListener);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('me-refreshed', handler as EventListener);
      }
    };
  }, []);

  // Track last user in a ref so load() can decide whether to ignore transient unauth
  useEffect(() => {
    lastUserRef.current = state.user ?? null;
  }, [state.user]);

  return useMemo(() => ({ ...state, refresh: refreshThrottled }), [state, refreshThrottled]);
}
