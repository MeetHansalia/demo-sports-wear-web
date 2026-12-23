"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { RailShowcase } from "./RailShowcase";
import { Plus } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/contexts/ToastContext";
import type { GarmentSize, Product } from "@/types/api";
import { formatCurrency } from "@/utils/format";

interface LookScrollSectionProps {
  products: Product[];
}

const LOOK_MODELS = [
  {
    src: "/images/looks/studio-form.png",
    label: "Studio form",
    pieces: [
      { slug: "poise-strappy-longline-bra", colour: "espresso" },
      { slug: "quiet-sculpt-high-rise-legging", colour: "espresso" },
    ],
  },
  {
    src: "/images/looks/quiet-layers.png",
    label: "Quiet layers",
    pieces: [
      { slug: "architect-track-shell-jacket", colour: "obsidian" },
      { slug: "limestone-tailored-wide-trouser", colour: "limestone" },
      { slug: "monolith-half-zip-pullover", colour: "limestone" },
      { slug: "kinetic-tapered-tech-trouser", colour: "obsidian" },
    ],
  },
  {
    src: "/images/looks/city-pace.png",
    label: "City pace",
    pieces: [
      { slug: "architect-track-shell-jacket", colour: "obsidian" },
      { slug: "limestone-tailored-wide-trouser", colour: "limestone" },
      { slug: "monolith-half-zip-pullover", colour: "limestone" },
    ],
  },
  {
    src: "/images/looks/open-stride.png",
    label: "Open stride",
    pieces: [
      { slug: "strider-shell-windbreaker", colour: "obsidian" },
      { slug: "tempo-7in-run-short", colour: "obsidian" },
    ],
  },
];

const LOOK_HOLD_MS = 4200;
const LOOK_TURN_S = 0.9;

function lookOffset(index: number, active: number, length: number) {
  let diff = index - active;
  const halfway = length / 2;
  if (diff > halfway) diff -= length;
  if (diff < -halfway) diff += length;
  return diff;
}

function uniqueProducts(products: Product[]) {
  const seen = new Set<string>();
  return products.filter((product) => {
    if (seen.has(product.id)) return false;
    seen.add(product.id);
    return true;
  });
}

function RailBar({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-0 h-2 rounded-full ${className}`}
      style={{
        background:
          "linear-gradient(180deg, #f6f4f0 0%, #d4d0c8 26%, #9c978e 50%, #d8d4cc 74%, #8d8880 100%)",
        boxShadow: "0 1px 2px rgba(42, 38, 32, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.8)",
      }}
    />
  );
}

function Hanger() {
  const wireId = React.useId().replace(/:/g, "");
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 82"
      className="relative z-[1] -mb-1 h-auto w-full max-w-[78px] sm:max-w-[96px]"
      fill="none"
    >
      <defs>
        <linearGradient id={wireId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c8c3bb" />
          <stop offset="40%" stopColor="#868178" />
          <stop offset="100%" stopColor="#5a564f" />
        </linearGradient>
      </defs>
      <path
        d="M60 34 C60 22 43 20 43 11 C43 2 77 1 77 12 C77 20 66 22 62 16"
        stroke={`url(#${wireId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path d="M60 30 V46" stroke={`url(#${wireId})`} strokeWidth="2.3" strokeLinecap="round" />
      <rect x="50" y="36" width="20" height="13" rx="1.2" fill="#161616" />
      <circle cx="60" cy="38.6" r="1.2" fill="#f3f0ea" />
      <path
        d="M60 46 L14 76 H106 L60 46"
        stroke={`url(#${wireId})`}
        strokeWidth="2.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M26 76 H94" stroke="#f7f4ef" strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function LookScrollSection({ products }: LookScrollSectionProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const { addItem } = useCart();
  const { notify } = useToast();
  const catalogue = useMemo(() => uniqueProducts(products), [products]);
  const looks = useMemo(
    () =>
      LOOK_MODELS.map((model) => ({
        ...model,
        items: model.pieces
          .map((piece) => {
            const product = catalogue.find((entry) => entry.slug === piece.slug);
            return product ? { product, colourSlug: piece.colour } : null;
          })
          .filter((item): item is { product: Product; colourSlug: string } => item !== null),
      })).filter((look) => look.items.length > 0),
    [catalogue],
  );
  const [activeLook, setActiveLook] = useState(0);
  const [shownLook, setShownLook] = useState(0);
  const [sizes, setSizes] = useState<Record<string, GarmentSize>>({});
  const [leavingId, setLeavingId] = useState<string | null>(null);
  const [packedIds, setPackedIds] = useState<string[]>([]);
  const pauseLoopUntil = useRef(0);
  const leavingRef = useRef<string | null>(null);
  const lookOffsetRef = useRef<Record<string, number>>({});
  const reduceMotionRef = useRef(false);
  leavingRef.current = leavingId;

  const showLook = (next: number) => {
    setActiveLook(next);
  };

  useEffect(() => {
    reduceMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    looks.forEach((look, index) => {
      lookOffsetRef.current[look.label] = lookOffset(index, activeLook, looks.length);
    });
  }, [activeLook, looks]);

  useEffect(() => {
    if (shownLook === activeLook) return;
    const delay = reduceMotionRef.current ? 0 : LOOK_TURN_S * 1000;
    const timer = window.setTimeout(() => setShownLook(activeLook), delay);
    return () => window.clearTimeout(timer);
  }, [activeLook, shownLook]);

  useEffect(() => {
    if (looks.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (leavingRef.current || Date.now() < pauseLoopUntil.current) return;
      setActiveLook((currentLook) => (currentLook + 1) % looks.length);
    }, LOOK_HOLD_MS);
    return () => window.clearInterval(timer);
  }, [looks.length]);

  const current = looks[activeLook] || looks[0];
  const shown = looks[shownLook] || current;
  const visibleItems = (shown?.items || []).filter((item) => !packedIds.includes(item.product.id));

  const chosenSize = (product: Product) =>
    sizes[product.id] || product.sizes[Math.min(1, product.sizes.length - 1)] || product.sizes[0];

  const addProduct = async (product: Product, fromLook: boolean, colourSlug?: string) => {
    const colour = product.colours.find((entry) => entry.slug === colourSlug) || product.colours[0];
    const size = chosenSize(product);
    if (!colour || !size) return;
    if (fromLook) setLeavingId(product.id);
    await addItem({
      product,
      colourSlug: colour.slug,
      size,
      quantity: 1,
      openDrawer: true,
    });
    notify(`Added ${product.name} (${size}) to bag`, "success");
    if (fromLook) {
      window.setTimeout(() => {
        setPackedIds((prev) => (prev.includes(product.id) ? prev : [...prev, product.id]));
        setLeavingId((currentId) => (currentId === product.id ? null : currentId));
      }, 1600);
    }
  };

  if (!current) return null;

  return (
    <section className="border-t border-[#e5e2dc] bg-[#f4f1eb]">
      <div className="flex flex-col">
          <div className="flex items-end justify-between gap-4 px-5 pt-4 pb-2 sm:px-8 sm:pt-6 sm:pb-3">
            <div>
              <p className="wf-kicker text-[#6b6862]">Now showing</p>
              <h2 className="mt-1.5 text-2xl font-medium tracking-tight sm:text-4xl">In This Look</h2>
            </div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#6b6862]">
              {String(shownLook + 1).padStart(2, "0")} / {String(looks.length).padStart(2, "0")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative h-[52vh] min-h-[420px] overflow-hidden bg-[#f4f1eb] lg:col-span-7 lg:h-[34rem]" style={{ perspective: 1200 }}>
              {looks.map((look, index) => {
                const offset = lookOffset(index, activeLook, looks.length);
                const previousOffset = lookOffsetRef.current[look.label];
                const jumped = previousOffset !== undefined && Math.abs(offset - previousOffset) > 1;
                const hidden = Math.abs(offset) > 1;
                const side = offset !== 0;
                const left = hidden ? (offset < 0 ? "-16%" : "116%") : offset < 0 ? "16%" : offset > 0 ? "84%" : "50%";
                return (
                  <motion.button
                    key={look.label}
                    type="button"
                    aria-label={side ? `Show ${look.label}` : look.label}
                    aria-hidden={hidden}
                    tabIndex={hidden || !side ? -1 : 0}
                    disabled={hidden || !side}
                    onClick={() => {
                      if (!side || hidden) return;
                      pauseLoopUntil.current = Date.now() + 6000;
                      showLook(index);
                    }}
                    initial={false}
                    animate={{
                      left,
                      bottom: hidden ? "18%" : side ? "30%" : "14%",
                      x: "-50%",
                      scale: hidden ? 0.34 : side ? 0.48 : 1,
                      rotateY: hidden ? (offset < 0 ? 28 : -28) : offset < 0 ? 18 : offset > 0 ? -18 : 0,
                      opacity: hidden ? 0 : 1,
                      zIndex: offset === 0 ? 3 : hidden ? 0 : 1,
                    }}
                    transition={{
                      duration: jumped || reduceMotionRef.current ? 0 : LOOK_TURN_S,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="absolute flex h-[72%] w-auto max-w-[56%] origin-bottom items-end justify-center disabled:pointer-events-none"
                  >
                    <img
                      src={look.src}
                      alt={side ? "" : look.label}
                      className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_18px_28px_rgba(17,17,17,0.12)]"
                    />
                  </motion.button>
                );
              })}
              <div className="absolute inset-x-0 bottom-12 z-10 px-5 sm:px-7">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#6b6862]">{shown.items.length} pieces</p>
                <p className="mt-1 text-xl font-medium text-[#111111]">{shown.label}</p>
              </div>
              <div className="absolute bottom-5 right-5 z-10 flex gap-2">
                <button
                  type="button"
                  aria-label="Previous look"
                  onClick={() => {
                    pauseLoopUntil.current = Date.now() + 6000;
                    showLook((activeLook - 1 + looks.length) % looks.length);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5e2dc] bg-white text-[#111111]"
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Next look"
                  onClick={() => {
                    pauseLoopUntil.current = Date.now() + 6000;
                    showLook((activeLook + 1) % looks.length);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5e2dc] bg-white text-[#111111]"
                >
                  ›
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-col justify-start bg-[#f7f4ef] px-4 py-3 lg:col-span-5 lg:justify-center lg:px-7 lg:py-5">
              <div className="relative">
                <RailBar className="left-0 right-0 top-[8px] sm:top-[9px]" />
                <div className={`grid gap-2 sm:gap-4 ${visibleItems.length === 4 ? "grid-cols-2 lg:grid-cols-4" : visibleItems.length === 2 ? "mx-auto w-full max-w-md grid-cols-2" : "grid-cols-3"}`}>
                {visibleItems.map(({ product, colourSlug }) => {
                  const colour = product.colours.find((entry) => entry.slug === colourSlug) || product.colours[0];
                  const size = chosenSize(product);
                  const leaving = leavingId === product.id;
                  return (
                    <div key={product.id} data-bag-origin="" className="flex min-w-0 flex-col items-center text-center">
                      <Hanger />
                      <Link href={`/products/${product.slug}`} className="block h-20 w-full sm:h-40">
                        <img
                          src={colour?.image}
                          alt={product.name}
                          className={`h-full w-full object-contain transition duration-300 ${leaving ? "opacity-0" : "opacity-100"}`}
                        />
                      </Link>
                      <Link href={`/products/${product.slug}`} className="mt-2 line-clamp-2 text-[11px] font-medium leading-snug text-[#111111] sm:text-xs">
                        {product.name}
                      </Link>
                      <p className="mt-1 text-[11px] text-[#6b6862]">{formatCurrency(product.price, product.currency)}</p>
                      <div className="mt-2 hidden flex-wrap justify-center gap-1 sm:flex">
                        {product.sizes.slice(0, 4).map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setSizes((prev) => ({ ...prev, [product.id]: option }))}
                            className={`h-6 min-w-6 border px-1 text-[10px] ${
                              option === size ? "border-[#111111] bg-[#111111] text-white" : "border-[#e5e2dc] text-[#111111]"
                            }`}
                          >
                            {option === "ONE SIZE" ? "OS" : option}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => void addProduct(product, true, colourSlug)}
                        aria-label={`Add ${product.name} to bag`}
                        className="mt-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-white sm:mt-2"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
              </div>
              {visibleItems.length === 0 && (
                <p className="py-8 text-center text-sm text-[#6b6862]">Every piece from this look is in your bag.</p>
              )}
            </div>
          </div>
      </div>

      <div ref={railRef}>
        <RailShowcase products={catalogue} />
      </div>
    </section>
  );
}
