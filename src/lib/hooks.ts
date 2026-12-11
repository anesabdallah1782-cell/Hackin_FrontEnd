"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useState } from "react";

import { api } from "./api";
import { useAuth } from "./auth";
import type { Role, Wilaya } from "./types";

export function useDebounced<T>(value: T, ms = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

interface AsyncState<T> {
  key: string | null; // the key the data / error belongs to
  data?: T;
  error?: string;
}

/**
 * Runs `fetcher` whenever `key` changes (and `enabled` is true).
 * `loading` is derived: true while the stored result belongs to another key.
 */
export function useAsync<T>(key: string, fetcher: () => Promise<T>, enabled = true) {
  const [state, setState] = useState<AsyncState<T>>({ key: null });
  const run = useEffectEvent(fetcher);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    run().then(
      (data) => active && setState({ key, data }),
      (err: unknown) => active && setState({ key, error: err instanceof Error ? err.message : "Something went wrong" }),
    );
    return () => {
      active = false;
    };
  }, [key, enabled]);

  const fresh = state.key === key;
  const update = useCallback(
    (fn: (data: T) => T) => setState((s) => (s.data === undefined ? s : { ...s, data: fn(s.data) })),
    [],
  );
  return {
    data: fresh ? state.data : undefined,
    error: fresh ? state.error : undefined,
    loading: enabled && !fresh,
    update,
  };
}

let wilayaCache: Promise<Wilaya[]> | null = null;

export function useWilayas(): Wilaya[] {
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  useEffect(() => {
    wilayaCache ??= api.wilayas().catch((err) => {
      wilayaCache = null;
      throw err;
    });
    wilayaCache.then(setWilayas).catch(() => setWilayas([]));
  }, []);
  return wilayas;
}

/**
 * Redirects to /login when signed out, or home when the role does not match.
 * Returns true once the page may render.
 */
export function useRequireAuth(role?: Role): boolean {
  const { user, loading } = useAuth();
  const router = useRouter();
  const allowed = !loading && !!user && (!role || user.role === role);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    else if (role && user.role !== role) router.replace("/");
  }, [loading, user, role, router]);

  return allowed;
}
