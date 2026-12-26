import React from "react";

export function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[3/4] w-full bg-[#eeece7] border border-[#ccff00]/15" />
      <div className="mt-3 space-y-2">
        <div className="h-3 w-2/3 bg-[#eeece7]" />
        <div className="h-2.5 w-1/3 bg-[#eeece7]" />
        <div className="flex gap-1.5 pt-1">
          <div className="h-3.5 w-3.5 rounded-full bg-[#eeece7]" />
          <div className="h-3.5 w-3.5 rounded-full bg-[#eeece7]" />
        </div>
      </div>
    </div>
  );
}
