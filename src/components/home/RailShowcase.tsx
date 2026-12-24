"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/contexts/ToastContext";
import type { GarmentSize, Product } from "@/types/api";
import { formatCurrency } from "@/utils/format";

const RAIL_ART: Record<string, { key: string; front: number; side: number; top: number }> = {
  "poise-strappy-longline-bra": { key: "bra", front: 152, side: 100, top: 69 },
  "architect-track-shell-jacket": { key: "jacket", front: 194, side: 127, top: 69 },
  "strider-shell-windbreaker": { key: "wind", front: 194, side: 127, top: 69 },
  "limestone-tailored-wide-trouser": { key: "pant", front: 177, side: 119, top: 71 },
  "quiet-sculpt-high-rise-legging": { key: "legging", front: 147, side: 103, top: 77 },
  "monolith-half-zip-pullover": { key: "pullover", front: 211, side: 141, top: 69 },
  "espresso-studio-sculpt-set": { key: "set", front: 142, side: 92, top: 72 },
  "kinetic-tapered-tech-trouser": { key: "trouser", front: 162, side: 112, top: 74 },
  "tempo-7in-run-short": { key: "short", front: 154, side: 107, top: 72 },
  "transit-matte-duffle-38l": { key: "bag", front: 152, side: 133, top: 85 },
};

const AUTOPLAY_MS = 3200;
const MANUAL_PAUSE_MS = 5000;

function tagFor(product: Product) {
  if (product.discountPercent && product.discountPercent > 0) {
    return { text: `-${product.discountPercent}%`, tone: "dark" as const };
  }
  if (product.badges.includes("Limited")) return { text: "ONLY 3 LEFT", tone: "dark" as const };
  if (product.badges.includes("New Arrival")) return { text: "NEW", tone: "light" as const };
  if (product.badges.includes("Best Seller")) return { text: "BEST", tone: "light" as const };
  return null;
}

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

const RAIL_EASE = [0.45, 0, 0.2, 1] as const;
const RAIL_TURN = 0.95;

export function RailShowcase({ products }: { products: Product[] }) {
  const { addItem } = useCart();
  const { notify } = useToast();
  const items = useMemo(
    () => products.filter((product) => RAIL_ART[product.slug]),
    [products],
  );
  const [cursor, setCursor] = useState(1);
  const [detail, setDetail] = useState(false);
  const [view, setView] = useState<"front" | "photo">("front");
  const [width, setWidth] = useState(1200);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pauseUntil = useRef(0);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (items.length < 2 || detail) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.hidden || Date.now() < pauseUntil.current) return;
      setCursor((current) => current + 1);
      setView("front");
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [items.length, detail]);

  useEffect(() => {
    if (!detail) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDetail(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail]);

  if (items.length === 0) return null;
  const selectedIndex = wrapIndex(cursor, items.length);
  const selected = items[selectedIndex];
  const colour = selected.colours[0];
  const mobile = width < 640;
  const centerScale = mobile ? 1.05 : 1.62;
  const sideScale = mobile ? 0.58 : 0.9;
  const sideCount = mobile ? 2 : 3;

  const select = (index: number) => {
    setCursor(index);
    setView("front");
  };

  const addSelected = async () => {
    const size: GarmentSize | undefined =
      selected.sizes[Math.min(1, selected.sizes.length - 1)] || selected.sizes[0];
    if (!colour || !size) return;
    await addItem({
      product: selected,
      colourSlug: colour.slug,
      size,
      quantity: 1,
      openDrawer: true,
    });
    notify(`Added ${selected.name} (${size}) to bag`, "success");
  };

  const tallest = Math.max(...items.map((product) => RAIL_ART[product.slug].front * centerScale * 1.25));
  const imageArea = tallest + 4;
  const stageHeight = imageArea + 78;

  const productAt = (slot: number) => items[wrapIndex(slot, items.length)];

  const widthOf = (slot: number, focused: boolean) => {
    const spec = RAIL_ART[productAt(slot).slug];
    return focused ? spec.front * centerScale : spec.front * sideScale;
  };

  const place = (slot: number) => {
    const offset = slot - cursor;
    if (offset === 0) return 0;
    const dir = Math.sign(offset);
    const dist = Math.abs(offset);
    let x = widthOf(cursor, true) * 0.5;
    for (let step = 1; step <= dist; step += 1) {
      const w = widthOf(cursor + dir * step, false);
      x += w * (step === 1 ? (mobile ? 0.62 : 0.72) : mobile ? 0.9 : 1.05);
      if (step < dist) x += w * (mobile ? 0.08 : 0.12);
    }
    return dir * x;
  };

  const slots = Array.from({ length: sideCount * 2 + 3 }, (_, i) => cursor - sideCount - 1 + i);

  return (
    <div className="relative overflow-x-clip border-t border-[#e4e0d8] bg-[#eeece7]">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 18%, #f7f6f3 0%, #eeece7 46%, #e7e4de 100%)",
        }}
      />
      <div className="relative mx-auto max-w-[1280px] px-4 pb-8 pt-5 sm:px-8 sm:pb-10 sm:pt-6">
        <p className="text-center text-[11px] font-medium uppercase tracking-[0.22em] text-[#5f5c56] sm:text-xs">
          The Collection <span className="px-2 text-[#b7b2a8]">|</span> Premium Performance
        </p>

        <div
          ref={stageRef}
          className="relative mx-auto mt-3 w-full touch-pan-y select-none sm:mt-4"
          style={{ height: stageHeight }}
        >
          <div className="absolute inset-0 overflow-x-clip">
              <AnimatePresence initial={false}>
              {slots.map((slot) => {
                const product = productAt(slot);
                const offset = slot - cursor;
                const focused = offset === 0;
                const tag = tagFor(product);
                const spec = RAIL_ART[product.slug];
                const sideW = spec.front * sideScale;
                const frontW = spec.front * centerScale;
                const x = place(slot);
                const hidden = Math.abs(offset) > sideCount;
                const garmentTop = 0;
                const edge = (offset < 0 ? -1 : 1) * (width / 2 + Math.max(frontW, sideW));
                const offscreenX = hidden ? edge : x;
                const turn = { duration: RAIL_TURN, ease: RAIL_EASE };
                return (
                  <motion.div
                    key={slot}
                    data-bag-origin=""
                    className="absolute top-0 left-1/2"
                    initial={{ x: edge, opacity: 0 }}
                    animate={{
                      x: offscreenX,
                      opacity: hidden ? 0 : 1,
                      zIndex: focused ? 20 : 10 - Math.abs(offset),
                    }}
                    exit={{ x: edge, opacity: 0 }}
                    transition={turn}
                    style={{ width: 0, pointerEvents: hidden ? "none" : "auto" }}
                  >
                    <button
                      type="button"
                      aria-label={focused ? `View ${product.name}` : `Show ${product.name}`}
                      aria-pressed={focused}
                      tabIndex={hidden ? -1 : 0}
                      className="absolute top-0 block cursor-pointer border-0 bg-transparent p-0"
                      style={{
                        perspective: 900,
                        width: focused ? frontW : sideW,
                        height: stageHeight,
                        left: -(focused ? frontW : sideW) / 2,
                      }}
                      onClick={() => {
                        if (focused) {
                          pauseUntil.current = Date.now() + MANUAL_PAUSE_MS;
                          setDetail(true);
                        } else {
                          pauseUntil.current = Date.now() + MANUAL_PAUSE_MS;
                          select(slot);
                        }
                      }}
                    >
                      <motion.div
                        initial={false}
                        animate={{
                          rotateY: focused ? 0 : offset < 0 ? 18 : -18,
                          y: garmentTop,
                        }}
                        transition={turn}
                        className="absolute inset-0"
                        style={{ transformOrigin: "50% 8%" }}
                      >
                        <motion.img
                          src={product.colours[0]?.image}
                          alt=""
                          draggable={false}
                          initial={false}
                          animate={{ opacity: focused ? 0 : 1 }}
                          transition={{ duration: 0.35, ease: "easeInOut" }}
                          className="absolute top-0 block max-w-none object-cover object-center"
                          style={{
                            width: sideW,
                            height: sideW * 1.25,
                            left: `calc(50% - ${sideW / 2}px)`,
                            top: imageArea - sideW * 1.25,
                          }}
                        />
                        <motion.img
                          src={product.colours[0]?.image}
                          alt={focused ? product.name : ""}
                          draggable={false}
                          initial={false}
                          animate={{ opacity: focused ? 1 : 0 }}
                          transition={{ duration: 0.35, ease: "easeInOut" }}
                          className="absolute top-0 block max-w-none object-cover object-center"
                          style={{
                            width: frontW,
                            height: frontW * 1.25,
                            left: `calc(50% - ${frontW / 2}px)`,
                            top: imageArea - frontW * 1.25,
                          }}
                        />
                        {tag && (
                          <motion.span
                            initial={false}
                            animate={{
                              top: imageArea - (focused ? frontW : sideW) * 1.25 + 8,
                              x: "-50%",
                              rotate: focused ? -4 : offset < 0 ? 6 : -6,
                            }}
                            transition={turn}
                            className={`absolute left-0 z-[2] whitespace-nowrap px-1.5 py-[3px] text-[8px] font-semibold uppercase tracking-[0.08em] sm:text-[9px] ${
                              tag.tone === "dark" ? "bg-[#1c1b19] text-[#f4f1eb]" : "bg-[#f7f5f1] text-[#1c1b19]"
                            }`}
                            style={{
                              boxShadow: "0 2px 4px rgba(30, 26, 22, 0.18)",
                              border: "1px solid rgba(40, 36, 32, 0.12)",
                            }}
                          >
                            {tag.text}
                          </motion.span>
                        )}
                      </motion.div>
                      <span
                        className="pointer-events-none absolute left-0 right-0 z-[3] flex flex-col items-center px-1 text-center"
                        style={{ top: imageArea + 10 }}
                      >
                        <span className={`block w-full truncate font-medium text-[#1d1c1a] ${focused ? "text-sm sm:text-base" : "text-[10px] sm:text-xs"}`}>
                          {product.name}
                        </span>
                        <span className={`mt-0.5 block w-full truncate text-[#6b6862] ${focused ? "text-[11px] sm:text-xs" : "text-[9px] sm:text-[10px]"}`}>
                          {product.subtitle}
                        </span>
                        <span className={`mt-0.5 block text-[#1d1c1a] ${focused ? "text-xs sm:text-sm" : "text-[10px] sm:text-[11px]"}`}>
                          {formatCurrency(product.price, product.currency)}
                        </span>
                      </span>
                    </button>
                  </motion.div>
                );
              })}
              </AnimatePresence>
          </div>
        </div>

        <div className="relative z-30 mx-auto mt-2 flex max-w-md flex-col items-center text-center">
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous piece"
              onClick={() => {
                pauseUntil.current = Date.now() + MANUAL_PAUSE_MS;
                select(cursor - 1);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#cfcac2] bg-[#f7f5f1] text-[#1d1c1a]"
            >
              ‹
            </button>
            <Link
              href={`/products/${selected.slug}`}
              className="inline-flex h-11 items-center rounded-full border border-[#c9c4bb] bg-[#f6f4f0] px-7 text-sm text-[#1d1c1a] shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,0_6px_16px_rgba(40,34,28,0.06)] transition hover:bg-white"
            >
              Shop the Collection
            </Link>
            <button
              type="button"
              aria-label="Next piece"
              onClick={() => {
                pauseUntil.current = Date.now() + MANUAL_PAUSE_MS;
                select(cursor + 1);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#cfcac2] bg-[#f7f5f1] text-[#1d1c1a]"
            >
              ›
            </button>
          </div>
          <button
            type="button"
            onClick={() => void addSelected()}
            className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1d1c1a] underline-offset-4 hover:underline"
          >
            Add to bag
          </button>
        </div>
      </div>

      <AnimatePresence>
        {detail && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[rgba(28,26,24,0.45)] px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetail(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selected.name}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-3xl overflow-hidden bg-[#eeece7] px-6 pb-8 pt-6 sm:px-10"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close"
                onClick={() => setDetail(false)}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#d4cfc6] bg-[#f7f5f1] text-[#1d1c1a]"
              >
                ×
              </button>
              <div className="relative mx-auto h-[420px] w-full max-w-md sm:h-[520px]">
                
                <img
                  src={colour?.image}
                  alt={selected.name}
                  className="mx-auto h-full w-auto object-contain"
                />
              </div>
              <div className="mt-2 flex justify-center gap-2">
                {(["front", "photo"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setView(option)}
                    className={`h-8 rounded-full border px-4 text-[11px] uppercase tracking-[0.14em] ${
                      view === option ? "border-[#1d1c1a] bg-[#1d1c1a] text-white" : "border-[#cfcac2] text-[#1d1c1a]"
                    }`}
                  >
                    {option === "front" ? "Garment" : "Look"}
                  </button>
                ))}
              </div>
              <p className="mt-5 text-center text-lg font-medium text-[#1d1c1a]">{selected.name}</p>
              <p className="mt-1 text-center text-xs text-[#6b6862]">{selected.subtitle}</p>
              <p className="mt-1 text-center text-sm text-[#1d1c1a]">{formatCurrency(selected.price, selected.currency)}</p>
              <div className="mt-4 flex justify-center">
                <Link
                  href={`/products/${selected.slug}`}
                  className="inline-flex h-11 items-center rounded-full border border-[#c9c4bb] bg-[#f6f4f0] px-7 text-sm text-[#1d1c1a]"
                >
                  Shop the Collection
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
