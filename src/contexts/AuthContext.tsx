"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { accountService } from "@/services/account.service";
import { getAuthToken, setAuthToken } from "@/services/api-client";
import type { CustomerProfile } from "@/types/api";

interface AuthContextValue {
  user: CustomerProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isPreviewAuth: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; message?: string; preview?: boolean }>;
  register: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<{ ok: boolean; message?: string; preview?: boolean }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateLocalUser: (patch: Partial<CustomerProfile>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const USER_STORAGE_KEY = "wf_auth_user_cache";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CustomerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPreviewAuth, setIsPreviewAuth] = useState(false);

  const refreshProfile = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const res = await accountService.getProfile();
      setUser(res.data);
      setIsPreviewAuth(res.__adapterMode === "preview");
      if (typeof window !== "undefined") {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.data));
      }
    } catch {
      setUser(null);
      setAuthToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const token = getAuthToken();
      if (token) {
        const cached = window.localStorage.getItem(USER_STORAGE_KEY);
        if (cached) {
          setUser(JSON.parse(cached) as CustomerProfile);
        }
      }
    } catch {
      // Ignore cache read error
    }
    void refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await accountService.login(email, password);
      setAuthToken(res.data.token);
      setUser(res.data.user);
      setIsPreviewAuth(res.__adapterMode === "preview");
      if (typeof window !== "undefined") {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.data.user));
      }
      return {
        ok: true,
        preview: res.__adapterMode === "preview",
        message:
          res.__adapterMode === "preview"
            ? "Signed in via local preview session (Express API offline)."
            : undefined,
      };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : "Unable to sign in.",
      };
    }
  }, []);

  const register = useCallback(
    async (payload: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      phone?: string;
    }) => {
      try {
        const res = await accountService.register(payload);
        setAuthToken(res.data.token);
        setUser(res.data.user);
        setIsPreviewAuth(res.__adapterMode === "preview");
        if (typeof window !== "undefined") {
          window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.data.user));
        }
        return {
          ok: true,
          preview: res.__adapterMode === "preview",
          message:
            res.__adapterMode === "preview"
              ? "Account created in local preview session (Express API offline)."
              : undefined,
        };
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : "Unable to create account.",
        };
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await accountService.logout();
    } catch {
      // Clear local session regardless
    }
    setAuthToken(null);
    setUser(null);
    setIsPreviewAuth(false);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  const updateLocalUser = useCallback((patch: Partial<CustomerProfile>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      if (typeof window !== "undefined") {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next));
      }
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        isPreviewAuth,
        login,
        register,
        logout,
        refreshProfile,
        updateLocalUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
