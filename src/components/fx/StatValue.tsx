"use client";

import { NumberTicker } from "@/components/ui/number-ticker";

function parseStat(raw: string) {
  const match = raw.match(/([0-9]+(?:\.[0-9]+)?)/);
  const numeric = match ? Number(match[1]) : 0;
  const decimals = match?.[1].includes(".") ? match[1].split(".")[1].length : 0;
  const prefix = match ? raw.slice(0, match.index) : "";
  const suffix = match ? raw.slice((match.index ?? 0) + match[1].length) : raw;
  return { numeric, decimals, prefix, suffix };
}

export function StatValue({ value, className }: { value: string; className?: string }) {
  const { numeric, decimals, prefix, suffix } = parseStat(value);

  if (!numeric) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span className={className}>
      {prefix}
      <NumberTicker value={numeric} decimalPlaces={decimals} className="text-inherit tracking-normal" />
      {suffix}
    </span>
  );
}
