import type { FitZoneStatus, MeasurementUnit } from "@/types/api";

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function resolveBackendMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (/^(https?:|blob:|data:)/i.test(url) || url.startsWith("/images/")) return url;
  const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");
  const origin = apiBase.replace(/\/api$/, "");
  return url.startsWith("/") ? `${origin}${url}` : `${origin}/${url}`;
}

export function formatCurrency(amount: number, currency: "INR" | "USD" = "INR"): string {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function cmToIn(cm: number): number {
  return Math.round((cm / 2.54) * 10) / 10;
}

export function inToCm(inches: number): number {
  return Math.round(inches * 2.54 * 10) / 10;
}

export function formatMeasurement(valueCm: number, unit: MeasurementUnit): string {
  if (unit === "in") return `${cmToIn(valueCm).toFixed(1)}"`;
  return `${Math.round(valueCm * 10) / 10} cm`;
}

export const FIT_STATUS_META: Record<
  FitZoneStatus,
  {
    label: string;
    shortLabel: string;
    color: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    svgStroke: string;
    svgFill: string;
  }
> = {
  too_tight: {
    label: "Too Tight",
    shortLabel: "Too Tight",
    color: "#8f3932",
    bgClass: "bg-[#8f3932]/10",
    textClass: "text-[#8f3932]",
    borderClass: "border-[#8f3932]/30",
    svgStroke: "#8f3932",
    svgFill: "rgba(143, 57, 50, 0.22)",
  },
  tight: {
    label: "Tight",
    shortLabel: "Tight",
    color: "#9e6b34",
    bgClass: "bg-[#9e6b34]/10",
    textClass: "text-[#9e6b34]",
    borderClass: "border-[#9e6b34]/30",
    svgStroke: "#9e6b34",
    svgFill: "rgba(158, 107, 52, 0.20)",
  },
  just_right: {
    label: "Just Right",
    shortLabel: "Just Right",
    color: "#3f5f46",
    bgClass: "bg-[#3f5f46]/10",
    textClass: "text-[#3f5f46]",
    borderClass: "border-[#3f5f46]/30",
    svgStroke: "#3f5f46",
    svgFill: "rgba(63, 95, 70, 0.22)",
  },
  slightly_loose: {
    label: "Slightly Loose",
    shortLabel: "Slightly Loose",
    color: "#4d6b7a",
    bgClass: "bg-[#4d6b7a]/10",
    textClass: "text-[#4d6b7a]",
    borderClass: "border-[#4d6b7a]/30",
    svgStroke: "#4d6b7a",
    svgFill: "rgba(77, 107, 122, 0.20)",
  },
  too_loose: {
    label: "Too Loose",
    shortLabel: "Too Loose",
    color: "#3b4661",
    bgClass: "bg-[#3b4661]/10",
    textClass: "text-[#3b4661]",
    borderClass: "border-[#3b4661]/30",
    svgStroke: "#3b4661",
    svgFill: "rgba(59, 70, 97, 0.22)",
  },
};

export function createSessionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `wf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
