"use client";

import { Button } from "@/components/common/Button";

export function StickyBuyBar({
  label,
  priceLabel,
  onAdd,
}: {
  label: string;
  priceLabel: string;
  onAdd: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#ccff00]/25 bg-[#070807]/95 px-4 py-3 lg:hidden">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-[#f3f4ee]">{label}</p>
          <p className="text-[11px] text-[#ccff00]">{priceLabel}</p>
        </div>
        <Button size="sm" onClick={onAdd}>
          Add to Bag
        </Button>
      </div>
    </div>
  );
}
