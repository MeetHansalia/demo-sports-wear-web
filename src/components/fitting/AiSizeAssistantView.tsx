"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Camera,
  Check,
  Info,
  Ruler,
  Save,
  Sparkles,
  Upload,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { BodyFitIllustration } from "@/components/fitting/BodyFitIllustration";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { accountService } from "@/services/account.service";
import { fittingService } from "@/services/fitting.service";
import type {
  BodyMeasurements,
  FittingRecommendationResponse,
  GarmentFitProfile,
  GarmentSize,
  MeasurementUnit,
  PreferredFit,
  VirtualTryOnStatus,
  ZoneFitResult,
} from "@/types/api";
import {
  cmToIn,
  cn,
  FIT_STATUS_META,
  inToCm,
} from "@/utils/format";

const DEFAULT_MEASUREMENTS_CM: BodyMeasurements = {
  height: 175,
  weight: 68,
  chest: 94,
  waist: 76,
  hip: 98,
  shoulder: 43,
};

export function AiSizeAssistantView() {
  const searchParams = useSearchParams();
  const initialProductSlug = searchParams.get("product");
  const { isAuthenticated } = useAuth();
  const { notify } = useToast();

  const [garments, setGarments] = useState<GarmentFitProfile[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [unit, setUnit] = useState<MeasurementUnit>("cm");
  const [preferredFit, setPreferredFit] = useState<PreferredFit>("regular");
  const [measurements, setMeasurements] = useState<BodyMeasurements>(DEFAULT_MEASUREMENTS_CM);
  const [recommendation, setRecommendation] = useState<FittingRecommendationResponse | null>(null);
  const [inspectedSize, setInspectedSize] = useState<GarmentSize>("M");
  const [compareSize, setCompareSize] = useState<GarmentSize | null>(null);
  const [activeZone, setActiveZone] = useState<ZoneFitResult["zone"] | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photoStatus, setPhotoStatus] = useState<string | null>(null);
  const [tryOnStatus, setTryOnStatus] = useState<VirtualTryOnStatus>({
    status: "idle",
    provider: "FASHN AI",
    message: "",
  });

  useEffect(() => {
    fittingService
      .getSupportedGarments()
      .then((res) => {
        const list = res.data || [];
        setGarments(list);
        if (list.length > 0) {
          const match = initialProductSlug
            ? list.find((g) => g.productSlug === initialProductSlug)
            : list[0];
          setSelectedProductId((match || list[0]).productId);
        }
      })
      .catch(() => {});

    if (isAuthenticated) {
      accountService
        .getMeasurements()
        .then((res) => {
          if (res.data) setMeasurements(res.data);
        })
        .catch(() => {});
    }
  }, [initialProductSlug, isAuthenticated]);

  const activeGarment =
    garments.find((g) => g.productId === selectedProductId) || garments[0] || null;

  const runRecommendation = useCallback(
    async (
      productId: string,
      curUnit: MeasurementUnit,
      curPref: PreferredFit,
      curMeas: BodyMeasurements,
    ) => {
      if (!productId) return;
      setCalculating(true);
      try {
        const res = await fittingService.recommend({
          productId,
          unit: curUnit,
          preferredFit: curPref,
          measurements: curMeas,
        });
        setRecommendation(res.data);
        setInspectedSize(res.data.recommendedSize);
        const recIdx = res.data.sizeEvaluations.findIndex(
          (e) => e.size === res.data.recommendedSize,
        );
        const nextIdx =
          recIdx >= 0 && recIdx < res.data.sizeEvaluations.length - 1
            ? recIdx + 1
            : Math.max(0, recIdx - 1);
        setCompareSize(res.data.sizeEvaluations[nextIdx]?.size || null);
      } catch (err) {
        notify(
          err instanceof Error
            ? err.message
            : "Could not fetch recommendation from Express backend.",
          "error",
        );
      } finally {
        setCalculating(false);
      }
    },
    [notify],
  );

  useEffect(() => {
    if (!selectedProductId) return;
    const t = setTimeout(() => {
      void runRecommendation(selectedProductId, unit, preferredFit, measurements);
    }, 280);
    return () => clearTimeout(t);
  }, [selectedProductId, unit, preferredFit, measurements, runRecommendation]);

  const toggleUnit = (nextUnit: MeasurementUnit) => {
    if (nextUnit === unit) return;
    const convert = (val: number) => (nextUnit === "in" ? cmToIn(val) : inToCm(val));
    setMeasurements((prev) => ({
      height: convert(prev.height),
      weight:
        nextUnit === "in"
          ? Math.round(prev.weight * 2.20462)
          : Math.round(prev.weight / 2.20462),
      chest: convert(prev.chest),
      waist: convert(prev.waist),
      hip: convert(prev.hip),
      shoulder: convert(prev.shoulder),
    }));
    setUnit(nextUnit);
  };

  const handleFieldChange = (field: keyof BodyMeasurements, raw: string) => {
    const val = parseFloat(raw);
    if (Number.isNaN(val)) return;
    setMeasurements((prev) => ({ ...prev, [field]: val }));
  };

  const handleSaveMeasurements = async () => {
    setSaving(true);
    try {
      const res = await accountService.saveMeasurements(measurements);
      notify(
        res.__adapterMode === "preview"
          ? "Measurements saved in local preview session."
          : "Measurements saved to your WE FIVE profile.",
        "success",
      );
    } catch {
      notify("Sign in or start Express API to persist measurements.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("frontPhoto", file);
    fd.append("height", String(measurements.height));
    fd.append("unit", unit);
    try {
      const res = await fittingService.uploadBodyPhotoForEstimate(fd);
      setPhotoStatus(res.data.message);
    } catch {
      setPhotoStatus(
        "Photo measurement extraction is awaiting Express backend computer-vision service.",
      );
    }
  };

  const handleTryOn = async () => {
    if (!activeGarment) return;
    setTryOnStatus({
      status: "processing",
      provider: "FASHN AI",
      message: "Checking FASHN AI integration endpoint...",
    });
    try {
      const res = await fittingService.requestVirtualTryOn({
        productId: activeGarment.productId,
      });
      setTryOnStatus(res.data);
    } catch {
      setTryOnStatus({
        status: "integration_pending",
        provider: "FASHN AI",
        message:
          "FASHN AI virtual try-on backend endpoint is unavailable. No fake preview image is displayed.",
      });
    }
  };

  const activeEval =
    recommendation?.sizeEvaluations.find((e) => e.size === inspectedSize) ||
    recommendation?.sizeEvaluations[0] ||
    null;

  const compareEval = compareSize
    ? recommendation?.sizeEvaluations.find((e) => e.size === compareSize) || null
    : null;

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-[#e5e2dc] bg-[#f7f6f3]">
        <div className="wf-container py-10 sm:py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="wf-kicker text-[#6b6862] inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              Server-Powered Visual Fit Guidance
            </p>
            <h1 className="text-3xl sm:text-5xl font-medium tracking-tight mt-2">
              AI Size Assistant
            </h1>
            <p className="text-xs sm:text-sm text-[#6b6862] max-w-2xl mt-2.5 leading-relaxed">
              Enter your body measurements and preferred fit. We send them directly to our fitting API to compare shoulders, chest, waist, and hips against garment spec tables — with zero guesswork.
            </p>
          </div>
          {recommendation?.source === "preview_adapter" && (
            <div className="bg-white border border-[#e5e2dc] px-4 py-2.5 text-[11px] text-[#4a4844] max-w-sm">
              <p className="font-semibold uppercase tracking-[0.12em] text-[10px] text-[#111111]">
                Preview Adapter Active
              </p>
              <p className="mt-0.5 leading-relaxed">
                Express API offline — responses come from the isolated preview adapter (`src/services/dev-adapter.ts`). No fitting equations live inside UI components.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Main 3-Column Interactive Studio */}
      <div className="wf-container py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left: Product + Measurement Inputs */}
        <div className="lg:col-span-4 space-y-6">
          {/* Select Garment */}
          <div className="border border-[#e5e2dc] p-5 space-y-4">
            <label
              htmlFor="fit-product"
              className="block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#6b6862]"
            >
              1. Select Garment
            </label>
            <select
              id="fit-product"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full h-11 px-3 border border-[#e5e2dc] bg-white text-xs font-medium outline-none focus:border-[#111111]"
            >
              {garments.map((g) => (
                <option key={g.productId} value={g.productId}>
                  {g.productName} ({g.fit})
                </option>
              ))}
            </select>

            {activeGarment && (
              <div className="flex items-center gap-3.5 pt-1">
                <img
                  src={activeGarment.image}
                  alt={activeGarment.productName}
                  className="w-16 aspect-[3/4] object-cover object-top bg-[#f2f0eb]"
                />
                <div className="text-xs space-y-1">
                  <p className="font-medium text-[#111111]">
                    {activeGarment.productName}
                  </p>
                  <p className="text-[#6b6862] text-[11px]">
                    {activeGarment.stretchLabel}
                  </p>
                  <Link
                    href={`/products/${activeGarment.productSlug}`}
                    className="text-[11px] underline text-[#111111] inline-block"
                  >
                    View product page
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Measurements Form */}
          <div className="border border-[#e5e2dc] p-5 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#6b6862]">
                2. Your Measurements
              </span>
              <div className="inline-flex border border-[#e5e2dc]">
                {(["cm", "in"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => toggleUnit(u)}
                    className={cn(
                      "px-3 py-1 text-[10.5px] font-semibold uppercase cursor-pointer",
                      unit === u
                        ? "bg-[#111111] text-white"
                        : "bg-white text-[#6b6862]",
                    )}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              {[
                { key: "height", label: `Height (${unit})` },
                { key: "weight", label: `Weight (${unit === "cm" ? "kg" : "lbs"})` },
                { key: "shoulder", label: `Shoulder (${unit})` },
                { key: "chest", label: `Chest / Bust (${unit})` },
                { key: "waist", label: `Waist (${unit})` },
                { key: "hip", label: `Hips (${unit})` },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-[10.5px] text-[#6b6862] mb-1">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={measurements[field.key as keyof BodyMeasurements]}
                    onChange={(e) =>
                      handleFieldChange(
                        field.key as keyof BodyMeasurements,
                        e.target.value,
                      )
                    }
                    className="w-full h-10 px-3 border border-[#e5e2dc] text-xs font-medium outline-none focus:border-[#111111]"
                  />
                </div>
              ))}
            </div>

            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6b6862] mb-2">
                Preferred Fit
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(["snug", "regular", "relaxed"] as const).map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => setPreferredFit(pref)}
                    className={cn(
                      "h-10 text-[11px] font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer",
                      preferredFit === pref
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-[#4a4844] border-[#e5e2dc] hover:border-[#111111]",
                    )}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                fullWidth
                loading={calculating}
                onClick={() =>
                  void runRecommendation(
                    selectedProductId,
                    unit,
                    preferredFit,
                    measurements,
                  )
                }
              >
                <Ruler className="w-3.5 h-3.5" />
                Calculate Fit
              </Button>
              <Button
                variant="outline"
                loading={saving}
                onClick={() => void handleSaveMeasurements()}
                title="Save measurements to account"
                aria-label="Save measurements"
              >
                <Save className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Optional Future Body Photo Upload */}
          <div className="border border-dashed border-[#cfc9bf] bg-[#faf9f7] p-5 space-y-2.5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#111111] inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" />
              Optional Photo Estimate (Future Input)
            </p>
            <p className="text-[11px] text-[#6b6862] leading-relaxed">
              Ready for Express computer-vision pipeline (`/api/fitting/photo-estimate`). Photos are never stored in browser storage.
            </p>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#111111] text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer hover:bg-[#111111] hover:text-white transition-colors">
              <Upload className="w-3.5 h-3.5" />
              Upload Reference Photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void handlePhotoUpload(e)}
              />
            </label>
            {photoStatus && (
              <p className="text-[11px] text-[#4a4844] bg-white border border-[#e5e2dc] p-2.5 mt-2">
                {photoStatus}
              </p>
            )}
          </div>
        </div>

        {/* Center: Interactive SVG Body Illustration */}
        <div className="lg:col-span-4 flex flex-col justify-between border border-[#e5e2dc] bg-[#faf9f7] p-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6b6862]">
                Inspecting Size
              </p>
              <h2 className="text-2xl font-medium text-[#111111]">
                Size {inspectedSize}
                {recommendation?.recommendedSize === inspectedSize && (
                  <span className="ml-2 text-[10px] font-semibold uppercase tracking-[0.14em] px-2 py-0.5 bg-[#3f5f46] text-white align-middle">
                    Recommended
                  </span>
                )}
              </h2>
            </div>
            {activeEval && (
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#6b6862]">
                  Match Score
                </p>
                <p className="text-xl font-semibold text-[#111111]">
                  {activeEval.matchScore}%
                </p>
              </div>
            )}
          </div>

          <BodyFitIllustration
            zones={activeEval?.zones || []}
            gender={activeGarment?.gender}
            activeZone={activeZone}
            onSelectZone={setActiveZone}
          />

          {/* 5-State Legend */}
          <div className="grid grid-cols-5 gap-1.5 pt-4 border-t border-[#e5e2dc] text-center">
            {(
              [
                "too_tight",
                "tight",
                "just_right",
                "slightly_loose",
                "too_loose",
              ] as const
            ).map((status) => (
              <div key={status} className="space-y-1">
                <span
                  className="block h-1.5 w-full"
                  style={{ backgroundColor: FIT_STATUS_META[status].color }}
                />
                <span className="block text-[9.5px] leading-tight text-[#4a4844]">
                  {FIT_STATUS_META[status].label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Recommendation, Size Selector, Comparison & FASHN AI */}
        <div className="lg:col-span-4 space-y-6">
          {/* Recommended Result */}
          {recommendation && (
            <div className="bg-[#111111] text-white p-6 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/60">
                    Recommended Size
                  </p>
                  <p className="text-5xl font-medium mt-1">
                    {recommendation.recommendedSize}
                  </p>
                </div>
                <span className="text-[10.5px] px-2.5 py-1 border border-white/25 uppercase tracking-[0.14em]">
                  {recommendation.confidence}% Confidence
                </span>
              </div>
              <p className="text-xs text-white/75 leading-relaxed">
                {recommendation.summary}
              </p>
              {activeGarment && (
                <Link
                  href={`/products/${activeGarment.productSlug}`}
                  className="block pt-2"
                >
                  <Button variant="light" fullWidth size="sm">
                    Shop Size {recommendation.recommendedSize}
                  </Button>
                </Link>
              )}
            </div>
          )}

          {/* Switch Size Dynamically */}
          {recommendation && (
            <div className="border border-[#e5e2dc] p-5 space-y-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#6b6862]">
                3. Preview Any Size on Body Map
              </p>
              <div className="grid grid-cols-5 gap-2">
                {recommendation.sizeEvaluations.map((ev) => (
                  <button
                    key={ev.size}
                    type="button"
                    onClick={() => setInspectedSize(ev.size)}
                    className={cn(
                      "py-2.5 border text-center transition-colors cursor-pointer relative",
                      inspectedSize === ev.size
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-[#111111] border-[#e5e2dc] hover:border-[#111111]",
                    )}
                  >
                    <span className="block text-xs font-semibold">{ev.size}</span>
                    <span className="block text-[9px] opacity-75">
                      {ev.matchScore}%
                    </span>
                    {ev.size === recommendation.recommendedSize && (
                      <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#3f5f46] text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Zone Breakdown */}
              {activeEval && (
                <div className="space-y-2.5 pt-2">
                  {activeEval.zones.map((z) => {
                    const meta = FIT_STATUS_META[z.status];
                    return (
                      <button
                        key={z.zone}
                        type="button"
                        onClick={() => setActiveZone(z.zone)}
                        className={cn(
                          "w-full text-left p-3 border transition-colors cursor-pointer",
                          activeZone === z.zone
                            ? "border-[#111111] bg-[#faf9f7]"
                            : "border-[#eeece7] hover:border-[#cfc9bf]",
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#111111]">
                            {z.label}
                          </span>
                          <span
                            className={cn(
                              "px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] border",
                              meta.bgClass,
                              meta.textClass,
                              meta.borderClass,
                            )}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#6b6862] mt-1">{z.note}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Compare Two Sizes Side-by-Side */}
          {recommendation && (
            <div className="border border-[#e5e2dc] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#6b6862]">
                  Compare Size {inspectedSize} vs
                </p>
                <select
                  value={compareSize || ""}
                  onChange={(e) => setCompareSize(e.target.value as GarmentSize)}
                  className="text-xs border border-[#e5e2dc] px-2 py-1 bg-white"
                >
                  {recommendation.sizeEvaluations
                    .filter((e) => e.size !== inspectedSize)
                    .map((e) => (
                      <option key={e.size} value={e.size}>
                        Size {e.size}
                      </option>
                    ))}
                </select>
              </div>
              {activeEval && compareEval && (
                <table className="w-full text-[11px] border-t border-[#eeece7]">
                  <thead>
                    <tr className="text-[#6b6862] uppercase tracking-[0.12em] text-[9.5px]">
                      <th className="py-2 text-left">Zone</th>
                      <th className="py-2 text-center">{activeEval.size}</th>
                      <th className="py-2 text-center">{compareEval.size}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ede8]">
                    {activeEval.zones.map((z) => {
                      const other = compareEval.zones.find((oz) => oz.zone === z.zone);
                      return (
                        <tr key={z.zone}>
                          <td className="py-2 font-medium">{z.label}</td>
                          <td className="py-2 text-center" style={{ color: FIT_STATUS_META[z.status].color }}>
                            {FIT_STATUS_META[z.status].shortLabel}
                          </td>
                          <td
                            className="py-2 text-center"
                            style={{
                              color: other ? FIT_STATUS_META[other.status].color : "#6b6862",
                            }}
                          >
                            {other ? FIT_STATUS_META[other.status].shortLabel : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Optional FASHN AI Virtual Try-On Integration Point */}
          <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#111111]">
                Virtual Try-On · FASHN AI
              </p>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.12em] px-2 py-0.5 bg-white border border-[#e5e2dc] text-[#6b6862]">
                Integration Ready
              </span>
            </div>
            <p className="text-[11px] text-[#6b6862] leading-relaxed">
              Backend webhook endpoint (`POST /api/fitting/virtual-try-on`) is prepared for server-side FASHN AI integration. Zero synthetic or mock try-on images are ever rendered.
            </p>
            <Button
              variant="outline"
              size="sm"
              fullWidth
              loading={tryOnStatus.status === "processing"}
              onClick={() => void handleTryOn()}
            >
              Check FASHN AI Endpoint Status
            </Button>
            {tryOnStatus.message && (
              <div className="flex items-start gap-2 bg-white border border-[#e5e2dc] p-3 text-[11px] text-[#4a4844]">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#6b6862]" />
                <span>{tryOnStatus.message}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
