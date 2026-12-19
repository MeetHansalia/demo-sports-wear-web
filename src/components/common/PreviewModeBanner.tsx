"use client";

import React, { useEffect, useState } from "react";
import { Radio, X } from "lucide-react";
import { API_BASE_URL, subscribePreviewMode } from "@/services/api-client";

export function PreviewModeBanner() {
  const [isPreview, setIsPreview] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    return subscribePreviewMode(setIsPreview);
  }, []);

  if (!isPreview || dismissed) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[85] max-w-sm bg-[#111111]/95 backdrop-blur text-white border border-white/15 px-3.5 py-2.5 shadow-lg">
      <div className="flex items-start gap-2.5">
        <Radio className="w-3.5 h-3.5 mt-0.5 text-[#c8b89a] shrink-0" />
        <div className="text-[11px] leading-relaxed flex-1">
          <p className="font-semibold uppercase tracking-[0.14em] text-[10px] text-[#e8e3d9]">
            Preview Adapter Active
          </p>
          <p className="text-white/75 mt-0.5">
            Express API at <span className="font-mono text-white/95">{API_BASE_URL}</span> is offline. Showing isolated preview fixtures; no live payments or backend writes occur.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Hide notice"
          className="text-white/50 hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
