"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { api, ApiError, tokens } from "./api";
import type { User } from "./types";

interface AuthState {
  user: User | null;
  loading: boolean; // true until the stored session has been checked
  login: (email: string, password: string) => Promise<User>;
  signup: (data: { full_name: string; email: string; password: string; phone: string | null; wilaya: string }) => Promise<User>;
  logout: () => void;
  reload: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

/** The signed-in user from the stored token, or null. */
async function loadSession(): Promise<User | null> {
  if (!tokens.access) return null;
  try {
    return await api.me();
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) tokens.clear();
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => setUser(await loadSession()), []);

  // Restore the session saved in localStorage.
  useEffect(() => {
    let active = true;
    loadSession().then((me) => {
      if (!active) return;
      setUser(me);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    tokens.save(await api.login(email, password));
    const me = await api.me();
    setUser(me);
    return me;
  }, []);

  const signup = useCallback<AuthState["signup"]>(
    async (data) => {
      await api.register(data);
      return login(data.email, data.password);
    },
    [login],
  );

  const logout = useCallback(() => {
    tokens.clear();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, signup, logout, reload }), [user, loading, login, signup, logout, reload]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
