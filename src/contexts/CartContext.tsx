"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { setPreviewModeActive } from "@/services/api-client";
import {
  calculateCartSummary,
  cartService,
  VALID_DEMO_COUPONS,
} from "@/services/cart.service";
import type { CartItem, CartSummary, GarmentSize, Product } from "@/types/api";
import { BagDropAnimation, type BagFlightOrigin } from "@/components/cart/BagDropAnimation";

interface AddToCartInput {
  product: Product;
  colourSlug: string;
  size: GarmentSize;
  quantity?: number;
  openDrawer?: boolean;
}

interface CartContextValue {
  cart: CartSummary;
  isDrawerOpen: boolean;
  isSyncing: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (input: AddToCartInput) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  updateVariant: (
    itemId: string,
    patch: { size?: GarmentSize; colourSlug?: string },
  ) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ ok: boolean; message: string }>;
  removeCoupon: () => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const GUEST_CART_KEY = "wf_guest_cart_v1";
const GUEST_COUPON_KEY = "wf_guest_coupon_v1";

function persistGuestCart(items: CartItem[], couponCode: string | null) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    if (couponCode) window.localStorage.setItem(GUEST_COUPON_KEY, couponCode);
    else window.localStorage.removeItem(GUEST_COUPON_KEY);
  } catch {
    // Ignore storage quota issues
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [syncedWithBackend, setSyncedWithBackend] = useState(false);
  const [backendCart, setBackendCart] = useState<CartSummary | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [bagFlight, setBagFlight] = useState<{
    image: string;
    playId: number;
    openDrawer: boolean;
    origin: BagFlightOrigin | null;
  } | null>(null);
  const bagPlayRef = useRef(0);
  const bagFlightRef = useRef(bagFlight);
  bagFlightRef.current = bagFlight;
  const bagOriginRef = useRef<(BagFlightOrigin & { at: number }) | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const rememberOrigin = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const host = target.closest("[data-bag-origin]");
      const image = host?.querySelector("img");
      if (!image) return;
      const rect = image.getBoundingClientRect();
      if (rect.width < 12 || rect.height < 12) return;
      bagOriginRef.current = {
        x: rect.left,
        y: rect.top,
        w: rect.width,
        h: rect.height,
        at: Date.now(),
      };
    };
    window.addEventListener("pointerdown", rememberOrigin, true);
    return () => window.removeEventListener("pointerdown", rememberOrigin, true);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(GUEST_CART_KEY);
      const savedCoupon = window.localStorage.getItem(GUEST_COUPON_KEY);
      if (saved) setItems(JSON.parse(saved) as CartItem[]);
      if (savedCoupon) setCouponCode(savedCoupon);
    } catch {
      // Ignore invalid JSON
    }
    setHydrated(true);

    // Attempt live Express cart sync
    cartService
      .getCart()
      .then((res) => {
        setBackendCart({ ...res.data, syncedWithBackend: true });
        setItems(res.data.items);
        setCouponCode(res.data.couponCode);
        setSyncedWithBackend(true);
      })
      .catch(() => {
        setSyncedWithBackend(false);
        setPreviewModeActive(true);
      });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistGuestCart(items, couponCode);
  }, [items, couponCode, hydrated]);

  const cart = useMemo<CartSummary>(() => {
    if (syncedWithBackend && backendCart) return backendCart;
    return calculateCartSummary(items, couponCode, false);
  }, [syncedWithBackend, backendCart, items, couponCode]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback(
    async ({
      product,
      colourSlug,
      size,
      quantity = 1,
      openDrawer: shouldOpen = true,
    }: AddToCartInput) => {
      const colour =
        product.colours.find((c) => c.slug === colourSlug) || product.colours[0];
      const variant =
        product.variants.find(
          (v) => v.colourSlug === colour.slug && v.size === size,
        ) ||
        product.variants.find((v) => v.colourSlug === colour.slug) ||
        product.variants[0];

      const itemId = variant.id;

      // Optimistic guest update
      setItems((prev) => {
        const existing = prev.find((i) => i.id === itemId);
        if (existing) {
          return prev.map((i) =>
            i.id === itemId
              ? { ...i, quantity: Math.min(i.maxStock, i.quantity + quantity) }
              : i,
          );
        }
        return [
          ...prev,
          {
            id: itemId,
            productId: product.id,
            productSlug: product.slug,
            variantId: variant.id,
            sku: variant.sku,
            name: product.name,
            image: colour.image,
            colourName: colour.name,
            colourSlug: colour.slug,
            colourHex: colour.hex,
            size,
            availableSizes: product.sizes,
            availableColours: product.colours.map((c) => ({
              name: c.name,
              slug: c.slug,
              hex: c.hex,
            })),
            unitPrice: variant.price,
            compareAtPrice: variant.compareAtPrice,
            quantity: Math.min(variant.stock || 10, quantity),
            maxStock: variant.stock || 10,
          },
        ];
      });

      bagPlayRef.current += 1;
      const remembered = bagOriginRef.current;
      const origin =
        remembered && Date.now() - remembered.at < 1500
          ? { x: remembered.x, y: remembered.y, w: remembered.w, h: remembered.h }
          : null;
      setBagFlight({
        image: colour.image || product.media[0]?.url || "",
        playId: bagPlayRef.current,
        openDrawer: shouldOpen,
        origin,
      });

      if (syncedWithBackend) {
        setIsSyncing(true);
        try {
          const res = await cartService.addItem({
            productId: product.id,
            variantId: variant.id,
            size,
            colour: colour.slug,
            quantity,
          });
          setBackendCart({ ...res.data, syncedWithBackend: true });
          setItems(res.data.items);
        } catch {
          setSyncedWithBackend(false);
          setBackendCart(null);
        } finally {
          setIsSyncing(false);
        }
      }
    },
    [syncedWithBackend],
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      setItems((prev) => prev.filter((i) => i.id !== itemId));
      if (syncedWithBackend) {
        setIsSyncing(true);
        try {
          const res = await cartService.removeItem(itemId);
          setBackendCart({ ...res.data, syncedWithBackend: true });
          setItems(res.data.items);
        } catch {
          setSyncedWithBackend(false);
          setBackendCart(null);
        } finally {
          setIsSyncing(false);
        }
      }
    },
    [syncedWithBackend],
  );

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (quantity <= 0) {
        await removeItem(itemId);
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId ? { ...i, quantity: Math.min(i.maxStock, quantity) } : i,
        ),
      );
      if (syncedWithBackend) {
        setIsSyncing(true);
        try {
          const res = await cartService.updateItem(itemId, { quantity });
          setBackendCart({ ...res.data, syncedWithBackend: true });
          setItems(res.data.items);
        } catch {
          setSyncedWithBackend(false);
          setBackendCart(null);
        } finally {
          setIsSyncing(false);
        }
      }
    },
    [removeItem, syncedWithBackend],
  );

  const updateVariant = useCallback(
    async (itemId: string, patch: { size?: GarmentSize; colourSlug?: string }) => {
      setItems((prev) =>
        prev.map((i) => {
          if (i.id !== itemId) return i;
          const nextColour = patch.colourSlug
            ? i.availableColours.find((c) => c.slug === patch.colourSlug) || {
                name: i.colourName,
                slug: i.colourSlug,
                hex: i.colourHex,
              }
            : { name: i.colourName, slug: i.colourSlug, hex: i.colourHex };
          return {
            ...i,
            size: patch.size || i.size,
            colourName: nextColour.name,
            colourSlug: nextColour.slug,
            colourHex: nextColour.hex,
          };
        }),
      );
      if (syncedWithBackend) {
        setIsSyncing(true);
        try {
          const res = await cartService.updateItem(itemId, {
            size: patch.size,
            colour: patch.colourSlug,
          });
          setBackendCart({ ...res.data, syncedWithBackend: true });
          setItems(res.data.items);
        } catch {
          setSyncedWithBackend(false);
          setBackendCart(null);
        } finally {
          setIsSyncing(false);
        }
      }
    },
    [syncedWithBackend],
  );

  const applyCoupon = useCallback(
    async (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: "Please enter a promo code." };
      }

      if (syncedWithBackend) {
        try {
          const res = await cartService.applyCoupon(normalized);
          setBackendCart({ ...res.data, syncedWithBackend: true });
          setCouponCode(res.data.couponCode);
          return { ok: true, message: `Coupon ${normalized} applied.` };
        } catch (err) {
          return {
            ok: false,
            message: err instanceof Error ? err.message : "Invalid coupon code.",
          };
        }
      }

      if (VALID_DEMO_COUPONS[normalized]) {
        setCouponCode(normalized);
        return {
          ok: true,
          message: `Preview coupon ${normalized} applied (${VALID_DEMO_COUPONS[normalized].description}).`,
        };
      }

      return {
        ok: false,
        message: "Code not recognized. Try QUIET10, WELCOME15, or APEX20 in preview mode.",
      };
    },
    [syncedWithBackend],
  );

  const removeCoupon = useCallback(async () => {
    setCouponCode(null);
    if (syncedWithBackend) {
      try {
        const res = await cartService.removeCoupon();
        setBackendCart({ ...res.data, syncedWithBackend: true });
      } catch {
        setSyncedWithBackend(false);
        setBackendCart(null);
      }
    }
  }, [syncedWithBackend]);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponCode(null);
    setBackendCart(null);
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        isDrawerOpen,
        isSyncing,
        openDrawer,
        closeDrawer,
        addItem,
        removeItem,
        updateQuantity,
        updateVariant,
        applyCoupon,
        removeCoupon,
        clearCart,
      }}
    >
      {children}
      <BagDropAnimation
        image={bagFlight?.image || null}
        playId={bagFlight?.playId || 0}
        origin={bagFlight?.origin}
        onDone={() => {
          if (bagFlightRef.current?.openDrawer) setIsDrawerOpen(true);
          setBagFlight(null);
        }}
      />
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
