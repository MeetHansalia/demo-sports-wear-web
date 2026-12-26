"use client";

import React from "react";
import { MotionConfig } from "motion/react";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { AuthProvider } from "./AuthContext";
import { CartProvider } from "./CartContext";
import { ToastProvider } from "./ToastContext";
import { WishlistProvider } from "./WishlistContext";

export function StorefrontProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <ToastProvider>
          <AuthProvider>
            <WishlistProvider>
              <CartProvider>{children}</CartProvider>
            </WishlistProvider>
          </AuthProvider>
        </ToastProvider>
      </SmoothScroll>
    </MotionConfig>
  );
}
