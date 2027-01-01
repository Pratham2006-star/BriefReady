"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@/types";
import { ApiError } from "@/services/api-client";
import { getCurrentUser, loginAccount, logoutAccount, registerAccount } from "@/services/auth.service";

interface AuthContextValue {
  user: User | null;
  ready: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  updateUser: (next: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setUser(await getCurrentUser());
      setError(null);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        setUser(null);
        setError(null);
        return;
      }
      setUser(null);
      setError(caught instanceof Error ? caught.message : "Could not connect to the backend.");
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const next = await loginAccount(email, password);
      setUser(next);
      setError(null);
      return next;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Login failed.");
      throw caught;
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    try {
      const next = await registerAccount(name, email, password);
      setUser(next);
      setError(null);
      return next;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Registration failed.");
      throw caught;
    }
  }, []);

  const logout = useCallback(async () => {
    await logoutAccount();
    setUser(null);
    setError(null);
  }, []);

  const updateUser = useCallback((next: User) => setUser(next), []);

  return (
    <AuthContext.Provider value={{ user, ready, error, login, register, logout, refresh, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
