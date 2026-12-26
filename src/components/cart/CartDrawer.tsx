"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { Button } from "@/components/common/Button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/contexts/ToastContext";
import type { GarmentSize } from "@/types/api";
import { formatCurrency } from "@/utils/format";

export function CartDrawer() {
  const {
    cart,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    updateVariant,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { notify } = useToast();

  const [couponInput, setCouponInput] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [applying, setApplying] = useState(false);
  const [cartItemsRef] = useAutoAnimate();

  const remainingForFreeShipping = Math.max(
    0,
    cart.freeShippingThreshold - Math.max(0, cart.subtotal - cart.discountAmount),
  );
  const shippingProgress = Math.min(
    100,
    ((cart.subtotal - cart.discountAmount) / cart.freeShippingThreshold) * 100,
  );

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplying(true);
    const res = await applyCoupon(couponInput);
    setCouponMsg({ text: res.message, ok: res.ok });
    if (res.ok) {
      setCouponInput("");
      notify(res.message, "success");
    }
    setApplying(false);
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[95]" aria-modal="true" role="dialog" aria-label="Shopping Bag" data-lenis-prevent>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={closeDrawer}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-0 bottom-0 w-full max-w-[440px] bg-white shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e2dc]">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em]">
                  Your Bag ({cart.itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close shopping bag"
                className="p-1.5 text-[#6b6862] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Free shipping bar */}
            {cart.items.length > 0 && (
              <div className="px-6 py-3 bg-[#f7f6f3] border-b border-[#e5e2dc]">
                <p className="text-[11px] text-[#2c2b28] mb-2">
                  {remainingForFreeShipping === 0
                    ? "Complimentary express shipping unlocked."
                    : `Add ${formatCurrency(remainingForFreeShipping)} more for complimentary express shipping.`}
                </p>
                <div className="h-[2px] w-full bg-[#dedad2] overflow-hidden">
                  <div
                    className="h-full bg-[#111111] transition-all duration-300"
                    style={{ width: `${Math.max(4, shippingProgress)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div ref={cartItemsRef} className="flex-1 overflow-y-auto px-6 py-5 space-y-5" data-lenis-prevent>
              {cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-[#cfc9bf] stroke-[1.2] mb-4" />
                  <p className="text-sm font-medium text-[#111111]">Your bag is empty</p>
                  <p className="text-xs text-[#6b6862] mt-1.5 max-w-[240px]">
                    Explore our architectural essentials engineered for quiet strength.
                  </p>
                  <Link href="/shop" onClick={closeDrawer} className="mt-6">
                    <Button>Shop Collection</Button>
                  </Link>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 pb-5 border-b border-[#eeece7] last:border-b-0"
                  >
                    <Link
                      href={`/products/${item.productSlug}`}
                      onClick={closeDrawer}
                      className="w-22 aspect-[3/4] bg-[#f7f6f3] shrink-0 overflow-hidden"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.productSlug}`}
                            onClick={closeDrawer}
                            className="text-[12.5px] font-medium text-[#111111] leading-snug hover:underline line-clamp-2"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => void removeItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#99958e] hover:text-[#8f3932] p-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Change colour for ${item.name}`}
                            value={item.colourSlug}
                            onChange={(e) =>
                              void updateVariant(item.id, { colourSlug: e.target.value })
                            }
                            className="text-[11px] bg-[#f7f6f3] border border-[#e5e2dc] px-2 py-1 outline-none cursor-pointer"
                          >
                            {item.availableColours.map((c) => (
                              <option key={c.slug} value={c.slug}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                          <select
                            aria-label={`Change size for ${item.name}`}
                            value={item.size}
                            onChange={(e) =>
                              void updateVariant(item.id, {
                                size: e.target.value as GarmentSize,
                              })
                            }
                            className="text-[11px] bg-[#f7f6f3] border border-[#e5e2dc] px-2 py-1 outline-none cursor-pointer"
                          >
                            {item.availableSizes.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#e5e2dc]">
                          <button
                            type="button"
                            onClick={() => void updateQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#f7f6f3] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-[11px] font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => void updateQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#f7f6f3] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-[12.5px] font-medium text-[#111111]">
                            {formatCurrency(item.unitPrice * item.quantity)}
                          </p>
                          {item.compareAtPrice && item.compareAtPrice > item.unitPrice && (
                            <p className="text-[10.5px] text-[#99958e] line-through">
                              {formatCurrency(item.compareAtPrice * item.quantity)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Totals & Checkout */}
            {cart.items.length > 0 && (
              <div className="border-t border-[#e5e2dc] px-6 py-5 bg-[#faf9f7] space-y-4">
                {cart.couponCode ? (
                  <div className="flex items-center justify-between bg-white border border-[#e5e2dc] px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#3f5f46]">
                      <Tag className="w-3.5 h-3.5" />
                      {cart.couponCode} applied (−{formatCurrency(cart.discountAmount)})
                    </span>
                    <button
                      type="button"
                      onClick={() => void removeCoupon()}
                      className="text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] hover:text-[#111111] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Promo code (e.g. QUIET10)"
                      className="flex-1 h-9 px-3 bg-white border border-[#e5e2dc] text-xs outline-none focus:border-[#111111]"
                    />
                    <Button type="submit" size="sm" variant="secondary" loading={applying}>
                      Apply
                    </Button>
                  </form>
                )}
                {couponMsg && !cart.couponCode && (
                  <p className={`text-[11px] ${couponMsg.ok ? "text-[#3f5f46]" : "text-[#8f3932]"}`}>
                    {couponMsg.text}
                  </p>
                )}

                <div className="space-y-1.5 text-xs text-[#4a4844]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatCurrency(cart.subtotal)}</span>
                  </div>
                  {cart.discountAmount > 0 && (
                    <div className="flex justify-between text-[#3f5f46]">
                      <span>Discount</span>
                      <span>−{formatCurrency(cart.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>
                      {cart.shippingFee === 0 ? "Complimentary" : formatCurrency(cart.shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated GST ({cart.taxRatePercent}%)</span>
                    <span>{formatCurrency(cart.taxAmount)}</span>
                  </div>
                  <div className="flex justify-between pt-2.5 border-t border-[#e5e2dc] text-sm font-semibold text-[#111111]">
                    <span>Total</span>
                    <span>{formatCurrency(cart.total)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Link href="/cart" onClick={closeDrawer}>
                    <Button variant="outline" fullWidth>
                      View Bag
                    </Button>
                  </Link>
                  <Link href="/checkout" onClick={closeDrawer}>
                    <Button fullWidth>Checkout</Button>
                  </Link>
                </div>
                {!cart.syncedWithBackend && (
                  <p className="text-[10px] text-[#6b6862] text-center">
                    Guest cart stored locally until Express API responds at localhost:5000.
                  </p>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
