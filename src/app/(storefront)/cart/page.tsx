"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { Button } from "@/components/common/Button";
import { AutoGrid } from "@/components/fx/AutoGrid";
import { Headline } from "@/components/fx/Headline";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/contexts/ToastContext";
import type { GarmentSize } from "@/types/api";
import { formatCurrency } from "@/utils/format";

export default function CartPage() {
  const {
    cart,
    updateQuantity,
    updateVariant,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { notify } = useToast();

  const [code, setCode] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await applyCoupon(code);
    setCouponFeedback({ text: res.message, ok: res.ok });
    if (res.ok) {
      setCode("");
      notify(res.message, "success");
    }
  };

  return (
    <div className="wf-container py-12 lg:py-16">
      <div className="border-b border-[#e5e2dc] pb-6 mb-10">
        <p className="wf-kicker text-[#6b6862]">Review Your Uniform</p>
        <Headline
          as="h1"
          text={`Shopping Bag (${cart.itemCount})`}
          className="text-3xl sm:text-4xl font-medium tracking-tight mt-1"
        />
        {cart.items.length > 0 && (
          <div className="mt-4 h-[2px] w-full bg-[#1b1e19] overflow-hidden">
            <div
              className="h-full bg-[#ccff00] transition-[width] duration-300"
              style={{
                width: `${Math.min(
                  100,
                  ((cart.subtotal - cart.discountAmount) / cart.freeShippingThreshold) * 100,
                )}%`,
              }}
            />
          </div>
        )}
      </div>

      {cart.items.length === 0 ? (
        <div className="border border-[#e5e2dc] bg-[#f7f6f3] py-20 px-6 text-center">
          <ShoppingBag className="w-10 h-10 text-[#cfc9bf] stroke-[1.2] mx-auto mb-4" />
          <h2 className="text-lg font-medium">Your bag is currently empty</h2>
          <p className="text-xs text-[#6b6862] mt-2">
            Explore our latest technical arrivals and curated sets.
          </p>
          <Link href="/shop" className="inline-block mt-6">
            <Button>Shop All Archive</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <AutoGrid className="lg:col-span-8 divide-y divide-[#e5e2dc] border-t border-b border-[#e5e2dc]">
            {cart.items.map((item) => (
              <div key={item.id} className="py-6 flex gap-5">
                <Link
                  href={`/products/${item.productSlug}`}
                  className="w-24 sm:w-28 aspect-[3/4] bg-[#f2f0eb] shrink-0 overflow-hidden"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover object-top"
                  />
                </Link>
                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        href={`/products/${item.productSlug}`}
                        className="text-sm sm:text-base font-medium text-[#111111] hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="text-[11px] font-mono text-[#99958e] mt-0.5">
                        SKU: {item.sku}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <select
                          value={item.colourSlug}
                          onChange={(e) =>
                            void updateVariant(item.id, { colourSlug: e.target.value })
                          }
                          className="text-xs bg-[#f7f6f3] border border-[#e5e2dc] px-2.5 py-1.5"
                        >
                          {item.availableColours.map((c) => (
                            <option key={c.slug} value={c.slug}>{c.name}</option>
                          ))}
                        </select>
                        <select
                          value={item.size}
                          onChange={(e) =>
                            void updateVariant(item.id, {
                              size: e.target.value as GarmentSize,
                            })
                          }
                          className="text-xs bg-[#f7f6f3] border border-[#e5e2dc] px-2.5 py-1.5"
                        >
                          {item.availableSizes.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-[#111111]">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </p>
                      <p className="text-[11px] text-[#6b6862]">
                        {formatCurrency(item.unitPrice)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#e5e2dc]">
                      <button
                        type="button"
                        onClick={() => void updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#f7f6f3] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => void updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#f7f6f3] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => void removeItem(item.id)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#6b6862] hover:text-[#8f3932] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </AutoGrid>

          <aside className="lg:col-span-4">
            <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-6 sm:p-7 space-y-5 sticky top-[128px]">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em]">
                Order Summary
              </h2>

              {cart.couponCode ? (
                <div className="flex items-center justify-between bg-white border border-[#e5e2dc] px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#3f5f46] font-medium">
                    <Tag className="w-3.5 h-3.5" />
                    {cart.couponCode} applied
                  </span>
                  <button
                    type="button"
                    onClick={() => void removeCoupon()}
                    className="text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Coupon code (QUIET10)"
                    className="flex-1 h-10 px-3 bg-white border border-[#e5e2dc] text-xs outline-none focus:border-[#111111]"
                  />
                  <Button type="submit" variant="secondary" size="sm" className="h-10">
                    Apply
                  </Button>
                </form>
              )}
              {couponFeedback && !cart.couponCode && (
                <p className={`text-[11px] ${couponFeedback.ok ? "text-[#3f5f46]" : "text-[#8f3932]"}`}>
                  {couponFeedback.text}
                </p>
              )}

              <div className="space-y-2 text-xs text-[#4a4844]">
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
                  <span>GST ({cart.taxRatePercent}%)</span>
                  <span>{formatCurrency(cart.taxAmount)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#e5e2dc] text-base font-semibold text-[#111111]">
                  <span>Total</span>
                  <span>{formatCurrency(cart.total)}</span>
                </div>
              </div>

              <Link href="/checkout" className="block">
                <Button size="lg" fullWidth>
                  Proceed to Checkout
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6b6862]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Secure demo checkout · 30-day free exchanges
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
