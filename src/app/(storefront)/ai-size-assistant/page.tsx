import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AiSizeAssistantView } from "@/components/fitting/AiSizeAssistantView";

export const metadata: Metadata = {
  title: "AI Size Assistant",
  description: "Interactive visual fit guidance and garment-level size comparison.",
};

export default function AiSizeAssistantPage() {
  return (
    <Suspense fallback={<div className="wf-container py-20 text-xs text-[#6b6862]">Loading AI Size Assistant...</div>}>
      <AiSizeAssistantView />
    </Suspense>
  );
}
