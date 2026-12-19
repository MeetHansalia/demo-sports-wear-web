"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { accountService } from "@/services/account.service";
import { useAuth } from "./AuthContext";

interface WishlistContextValue {
  wishlistIds: string[];
  count: number;
  hasItem: (productId: string) => boolean;
  toggleItem: (productId: string) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const WISHLIST_STORAGE_KEY = "wf_wishlist_ids_v1";

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) setWishlistIds(JSON.parse(saved) as string[]);
    } catch {
      // Ignore parse error
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore quota error
    }
  }, [wishlistIds, hydrated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    accountService
      .getWishlist()
      .then((res) => {
        if (res.__adapterMode !== "preview" && Array.isArray(res.data)) {
          setWishlistIds(res.data);
        }
      })
      .catch(() => {
        // Retain local cache
      });
  }, [isAuthenticated]);

  const hasItem = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds],
  );

  const toggleItem = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId],
      );
      if (isAuthenticated) {
        try {
          if (exists) await accountService.removeWishlistItem(productId);
          else await accountService.addWishlistItem(productId);
        } catch {
          // Keep optimistic UI state
        }
      }
    },
    [wishlistIds, isAuthenticated],
  );

  const removeItem = useCallback(
    async (productId: string) => {
      setWishlistIds((prev) => prev.filter((id) => id !== productId));
      if (isAuthenticated) {
        try {
          await accountService.removeWishlistItem(productId);
        } catch {
          // Keep optimistic state
        }
      }
    },
    [isAuthenticated],
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        count: wishlistIds.length,
        hasItem,
        toggleItem,
        removeItem,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}
