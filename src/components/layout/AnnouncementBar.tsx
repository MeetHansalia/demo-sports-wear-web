"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { storefrontService } from "@/services/storefront.service";
import type { AnnouncementItem } from "@/types/api";

export function AnnouncementBar() {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    storefrontService
      .getAnnouncements()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) setItems(res.data);
      })
      .catch(() => {
        // Leave bar quiet if API disabled
      });
  }, []);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [items.length]);

  const active = items[index];
  if (!active) {
    return (
      <div className="bg-[#070807] text-[#ccff00] h-9 flex items-center justify-center text-[10.5px] tracking-[0.14em] uppercase px-4 border-b border-[#ccff00]/20">
        Quiet Power Within · Express Shipping Above ₹3,999
      </div>
    );
  }

  return (
    <div className="bg-[#070807] text-[#ccff00] h-9 relative flex items-center justify-center px-10 overflow-hidden border-b border-[#ccff00]/20">
      {items.length > 1 && (
        <button
          type="button"
          onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}
          aria-label="Previous announcement"
          className="absolute left-3 text-white/50 hover:text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="text-[10.5px] tracking-[0.13em] uppercase text-center truncate max-w-4xl"
        >
          {active.href ? (
            <Link href={active.href} className="hover:underline underline-offset-4">
              {active.text}
            </Link>
          ) : (
            <span>{active.text}</span>
          )}
        </motion.div>
      </AnimatePresence>
      {items.length > 1 && (
        <button
          type="button"
          onClick={() => setIndex((i) => (i + 1) % items.length)}
          aria-label="Next announcement"
          className="absolute right-3 text-white/50 hover:text-white transition-colors cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
