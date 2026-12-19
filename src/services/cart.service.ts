import { apiRequest } from "./api-client";
import type { CartItem, CartSummary, GarmentSize } from "@/types/api";

export const FREE_SHIPPING_THRESHOLD = 3999;
export const STANDARD_SHIPPING_FEE = 199;
export const GST_RATE = 0.12;

export const VALID_DEMO_COUPONS: Record<string, { percent: number; description: string }> = {
  QUIET10: { percent: 10, description: "10% off your WE FIVE order" },
  WELCOME15: { percent: 15, description: "15% welcome member discount" },
  APEX20: { percent: 20, description: "20% Apex archive privilege" },
};

export function calculateCartSummary(
  items: CartItem[],
  couponCode: string | null,
  syncedWithBackend: boolean,
): CartSummary {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const normalizedCode = couponCode ? couponCode.trim().toUpperCase() : null;
  const couponRule = normalizedCode ? VALID_DEMO_COUPONS[normalizedCode] : undefined;
  const discountAmount = couponRule ? Math.round((subtotal * couponRule.percent) / 100) : 0;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const shippingFee =
    items.length === 0 || taxableAmount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const taxAmount = Math.round(taxableAmount * GST_RATE);
  const total = taxableAmount + shippingFee + taxAmount;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items,
    couponCode: couponRule ? normalizedCode : null,
    couponDescription: couponRule?.description,
    subtotal,
    discountAmount,
    shippingFee,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    taxAmount,
    taxRatePercent: 12,
    total,
    itemCount,
    currency: "INR",
    syncedWithBackend,
  };
}

export const cartService = {
  getCart() {
    return apiRequest<CartSummary>("/cart", { method: "GET", timeoutMs: 2500 });
  },

  addItem(payload: {
    productId: string;
    variantId: string;
    size: GarmentSize;
    colour: string;
    quantity: number;
  }) {
    return apiRequest<CartSummary>("/cart/items", {
      method: "POST",
      body: payload,
      timeoutMs: 2500,
    });
  },

  updateItem(
    itemId: string,
    payload: { quantity?: number; size?: GarmentSize; colour?: string; variantId?: string },
  ) {
    return apiRequest<CartSummary>(`/cart/items/${encodeURIComponent(itemId)}`, {
      method: "PATCH",
      body: payload,
      timeoutMs: 2500,
    });
  },

  removeItem(itemId: string) {
    return apiRequest<CartSummary>(`/cart/items/${encodeURIComponent(itemId)}`, {
      method: "DELETE",
      timeoutMs: 2500,
    });
  },

  applyCoupon(code: string) {
    return apiRequest<CartSummary>("/cart/coupon", {
      method: "POST",
      body: { code },
      timeoutMs: 2500,
    });
  },

  removeCoupon() {
    return apiRequest<CartSummary>("/cart/coupon", {
      method: "DELETE",
      timeoutMs: 2500,
    });
  },

  mergeGuestCart(sessionId: string) {
    return apiRequest<CartSummary>("/cart/merge", {
      method: "POST",
      body: { sessionId },
      timeoutMs: 2500,
    });
  },
};
