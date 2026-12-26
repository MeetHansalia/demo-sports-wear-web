"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { WeFiveLogo } from "@/components/common/Logo";
import { useFxPrefs } from "./useFxPrefs";

const STORAGE_KEY = "wf-fx-loader-seen";

export function CinematicLoader() {
  const { reducedMotion } = useFxPrefs();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      return;
    }
    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* ignore quota / private mode */
      }
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fx-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          aria-live="polite"
          aria-label="Loading WE FIVE"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="fx-loader-mark"
          >
            <WeFiveLogo inverted />
            <p className="fx-loader-kicker">Athlete of 2050</p>
            <span className="fx-loader-bar" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
