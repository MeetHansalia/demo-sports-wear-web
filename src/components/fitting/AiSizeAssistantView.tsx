"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Headline } from "@/components/fx/Headline";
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
import { Modal } from "@/components/common/Modal";
const FitModel3D = dynamic(
  () => import("@/components/fitting/RealisticFitModel").then((mod) => mod.RealisticFitModel),
  {
    ssr: false,
    loading: () => (
      <div className="h-[520px] w-full bg-[#f5f3ef] text-[11px] text-[#6b6862] flex items-center justify-center">
        Loading fit model
      </div>
    ),
  },
);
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
  TryOnEngineStatus,
  VirtualTryOnStatus,
  ZoneFitResult,
} from "@/types/api";
import {
  cmToIn,
  cn,
  FIT_STATUS_META,
  inToCm,
  resolveBackendMediaUrl,
} from "@/utils/format";
import {
  MEASUREMENT_KEYS,
  getMeasurementRange,
  parseValidMeasurements,
  validateMeasurementDrafts,
  validateMeasurementField,
  validatePhotoFile,
  type MeasurementDrafts,
  type MeasurementErrors,
} from "@/utils/measurement-validation";

const TRYON_JOB_STORAGE_KEY = "wefive-tryon-job";

const DEFAULT_MEASUREMENTS_CM: BodyMeasurements = {
  height: 175,
  weight: 68,
  chest: 94,
  waist: 76,
  hip: 98,
  shoulder: 43,
};

function toMeasurementDrafts(values: BodyMeasurements): MeasurementDrafts {
  return {
    height: String(values.height),
    weight: String(values.weight),
    chest: String(values.chest),
    waist: String(values.waist),
    hip: String(values.hip),
    shoulder: String(values.shoulder),
  };
}

function convertDraftValue(raw: string, convert: (val: number) => number): string {
  if (raw.trim() === "") return "";
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return raw;
  return String(convert(parsed));
}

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
  const [measurementDrafts, setMeasurementDrafts] = useState<MeasurementDrafts>(
    toMeasurementDrafts(DEFAULT_MEASUREMENTS_CM),
  );
  const [measurementErrors, setMeasurementErrors] = useState<MeasurementErrors>({});
  const [touchedMeasurements, setTouchedMeasurements] = useState<
    Partial<Record<keyof BodyMeasurements, boolean>>
  >({});
  const [recommendation, setRecommendation] = useState<FittingRecommendationResponse | null>(null);
  const [inspectedSize, setInspectedSize] = useState<GarmentSize>("M");
  const [compareSize, setCompareSize] = useState<GarmentSize | null>(null);
  const [activeZone, setActiveZone] = useState<ZoneFitResult["zone"] | null>(null);
  const [bodyChoice, setBodyChoice] = useState<"women" | "men" | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photoStatus, setPhotoStatus] = useState<string | null>(null);
  const [personPhoto, setPersonPhoto] = useState<File | null>(null);
  const [personPreview, setPersonPreview] = useState<string | null>(null);
  const [tryOnConsent, setTryOnConsent] = useState(false);
  const [engineStatus, setEngineStatus] = useState<TryOnEngineStatus | null>(null);
  const [tryOnStatus, setTryOnStatus] = useState<VirtualTryOnStatus>({
    status: "idle",
    provider: "FASHN VTON v1.5",
    message: "",
  });
  const [resultOpen, setResultOpen] = useState(false);
  const previewUrlRef = useRef<string | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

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
          if (res.data) {
            setMeasurements(res.data);
            setMeasurementDrafts(toMeasurementDrafts(res.data));
          }
        })
        .catch(() => {});
    }

    fittingService
      .getTryOnEngine()
      .then((res) => setEngineStatus(res.data))
      .catch(() =>
        setEngineStatus({
          ready: false,
          loading: false,
          device: "offline",
          cuda: false,
          message: "Could not reach the local FASHN VTON service.",
        }),
      );
  }, [initialProductSlug, isAuthenticated]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  useEffect(() => {
    const savedJobId = window.sessionStorage.getItem(TRYON_JOB_STORAGE_KEY);
    if (!savedJobId) return;
    fittingService
      .getVirtualTryOn(savedJobId)
      .then((res) => setTryOnStatus(res.data))
      .catch(() => window.sessionStorage.removeItem(TRYON_JOB_STORAGE_KEY));
  }, []);

  useEffect(() => {
    if (!tryOnStatus.jobId) return;
    window.sessionStorage.setItem(TRYON_JOB_STORAGE_KEY, tryOnStatus.jobId);
    if (tryOnStatus.status !== "queued" && tryOnStatus.status !== "processing") return;
    const timer = window.setInterval(() => {
      fittingService
        .getVirtualTryOn(tryOnStatus.jobId!)
        .then((res) => setTryOnStatus(res.data))
        .catch(() => {});
    }, 2500);
    return () => window.clearInterval(timer);
  }, [tryOnStatus.jobId, tryOnStatus.status]);

  useEffect(() => {
    if (!tryOnStatus.resultImageUrl) return;
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [tryOnStatus.resultImageUrl]);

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
    const complete = parseValidMeasurements(measurementDrafts, unit);
    if (!complete) return;
    const t = setTimeout(() => {
      void runRecommendation(selectedProductId, unit, preferredFit, complete);
    }, 280);
    return () => clearTimeout(t);
  }, [selectedProductId, unit, preferredFit, measurementDrafts, runRecommendation]);

  const showMeasurementErrors = (drafts: MeasurementDrafts, nextUnit: MeasurementUnit) => {
    const errors = validateMeasurementDrafts(drafts, nextUnit);
    setMeasurementErrors(errors);
    setTouchedMeasurements({
      height: true,
      weight: true,
      chest: true,
      waist: true,
      hip: true,
      shoulder: true,
    });
    return errors;
  };

  const toggleUnit = (nextUnit: MeasurementUnit) => {
    if (nextUnit === unit) return;
    const convert = (val: number) => (nextUnit === "in" ? cmToIn(val) : inToCm(val));
    const convertWeight = (val: number) =>
      nextUnit === "in" ? Math.round(val * 2.20462) : Math.round(val / 2.20462);
    setMeasurements((prev) => ({
      height: convert(prev.height),
      weight: convertWeight(prev.weight),
      chest: convert(prev.chest),
      waist: convert(prev.waist),
      hip: convert(prev.hip),
      shoulder: convert(prev.shoulder),
    }));
    const nextDrafts = {
      height: convertDraftValue(measurementDrafts.height, convert),
      weight: convertDraftValue(measurementDrafts.weight, convertWeight),
      chest: convertDraftValue(measurementDrafts.chest, convert),
      waist: convertDraftValue(measurementDrafts.waist, convert),
      hip: convertDraftValue(measurementDrafts.hip, convert),
      shoulder: convertDraftValue(measurementDrafts.shoulder, convert),
    };
    setMeasurementDrafts(nextDrafts);
    if (Object.keys(measurementErrors).length > 0) {
      setMeasurementErrors(validateMeasurementDrafts(nextDrafts, nextUnit));
    }
    setUnit(nextUnit);
  };

  const refreshFieldErrors = (
    drafts: MeasurementDrafts,
    field: keyof BodyMeasurements,
    raw: string,
  ) => {
    const nextDrafts = { ...drafts, [field]: raw };
    const allFilled = MEASUREMENT_KEYS.every((key) => nextDrafts[key].trim() !== "");
    if (allFilled) {
      setMeasurementErrors(validateMeasurementDrafts(nextDrafts, unit));
      return;
    }
    setMeasurementErrors((prev) => {
      const next = { ...prev };
      const error = validateMeasurementField(field, raw, unit);
      if (error) next[field] = error;
      else delete next[field];
      return next;
    });
  };

  const handleFieldChange = (field: keyof BodyMeasurements, raw: string) => {
    setMeasurementDrafts((prev) => ({ ...prev, [field]: raw }));
    if (touchedMeasurements[field]) {
      refreshFieldErrors(measurementDrafts, field, raw);
    }
    if (raw.trim() === "") return;
    const val = Number(raw);
    if (!Number.isFinite(val)) return;
    if (validateMeasurementField(field, raw, unit)) return;
    setMeasurements((prev) => ({ ...prev, [field]: val }));
  };

  const handleFieldBlur = (field: keyof BodyMeasurements, raw: string) => {
    setTouchedMeasurements((prev) => ({ ...prev, [field]: true }));
    refreshFieldErrors(measurementDrafts, field, raw);
  };

  const handleSaveMeasurements = async () => {
    const errors = showMeasurementErrors(measurementDrafts, unit);
    if (Object.keys(errors).length > 0) {
      notify("Enter measurements in a human range before saving.", "error");
      return;
    }
    const complete = parseValidMeasurements(measurementDrafts, unit);
    if (!complete) {
      notify("Enter all measurements before saving.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await accountService.saveMeasurements(complete);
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
    const photoError = validatePhotoFile(file);
    if (photoError) {
      setPhotoStatus(photoError);
      e.target.value = "";
      return;
    }
    const heightError = validateMeasurementField("height", measurementDrafts.height, unit);
    if (heightError) {
      setTouchedMeasurements((prev) => ({ ...prev, height: true }));
      setMeasurementErrors((prev) => ({ ...prev, height: heightError }));
      setPhotoStatus("Enter a human height before estimating from a photo.");
      e.target.value = "";
      return;
    }
    const fd = new FormData();
    fd.append("frontPhoto", file);
    fd.append("height", measurementDrafts.height.trim());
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

  const setPreviewFromFile = (file: File) => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const url = URL.createObjectURL(file);
    previewUrlRef.current = url;
    setPersonPhoto(file);
    setPersonPreview(url);
    setResultOpen(false);
    window.sessionStorage.removeItem(TRYON_JOB_STORAGE_KEY);
    setTryOnStatus({
      status: "idle",
      provider: "FASHN VTON v1.5",
      message: "",
    });
  };

  const handleTryOnPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const photoError = validatePhotoFile(file);
    if (photoError) {
      setTryOnStatus({
        status: "failed",
        provider: "FASHN VTON v1.5",
        message: photoError,
      });
      e.target.value = "";
      return;
    }
    setPreviewFromFile(file);
  };

  const handleDemoPersonPhoto = async () => {
    const response = await fetch("/images/hero-women.jpg");
    const blob = await response.blob();
    setPreviewFromFile(new File([blob], "demo-model.jpg", { type: blob.type || "image/jpeg" }));
  };

  const handleTryOn = async () => {
    if (!activeGarment) return;
    if (activeGarment.supportsVirtualTryOn === false) {
      setTryOnStatus({
        status: "integration_pending",
        provider: "FASHN VTON v1.5",
        message: "This garment is not enabled for virtual try-on.",
      });
      return;
    }
    if (!personPhoto) {
      setTryOnStatus({
        status: "integration_pending",
        provider: "FASHN VTON v1.5",
        message: "Upload a full-body photo, or use the demo model photo, before generating a try-on.",
      });
      return;
    }
    if (!tryOnConsent) {
      setTryOnStatus({
        status: "integration_pending",
        provider: "FASHN VTON v1.5",
        message: "Confirm photo consent before running virtual try-on.",
      });
      return;
    }
    setTryOnStatus({
      status: "processing",
      provider: "FASHN VTON v1.5",
      message: "Sending your photo to the local FASHN VTON v1.5 service...",
    });
    try {
      const res = await fittingService.requestVirtualTryOn({
        productId: activeGarment.productId,
        personPhoto,
        consent: true,
      });
      if (res.data.jobId) window.sessionStorage.setItem(TRYON_JOB_STORAGE_KEY, res.data.jobId);
      setTryOnStatus(res.data);
      if (res.data.resultImageUrl) setResultOpen(true);
    } catch {
      setTryOnStatus({
        status: "failed",
        provider: "FASHN VTON v1.5",
        message:
          "Virtual try-on backend is unavailable. No fake preview image is displayed.",
      });
    }
  };

  const activeEval =
    recommendation?.sizeEvaluations.find((e) => e.size === inspectedSize) ||
    recommendation?.sizeEvaluations[0] ||
    null;
  const inspectedGarment =
    activeGarment?.sizes.find((size) => size.size === inspectedSize) || null;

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
            <Headline as="h1" text="AI Size Assistant" className="text-3xl sm:text-5xl font-medium tracking-tight mt-2" />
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
      <div className="wf-container py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-x-10 lg:gap-y-6">
        {/* Left: Product */}
        <div className="lg:col-span-4 lg:col-start-1 lg:row-start-1 space-y-6">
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
        </div>

        {/* Left: Measurement Inputs, level with the fitting diagram */}
        <div className="lg:col-span-4 lg:col-start-1 lg:row-start-2 space-y-6">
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
              ].map((field) => {
                const key = field.key as keyof BodyMeasurements;
                const range = getMeasurementRange(key, unit);
                const error = measurementErrors[key];
                const errorId = `measure-${key}-error`;
                return (
                  <div key={field.key}>
                    <label
                      htmlFor={`measure-${key}`}
                      className="block text-[10.5px] text-[#6b6862] mb-1"
                    >
                      {field.label}
                    </label>
                    <input
                      id={`measure-${key}`}
                      type="number"
                      inputMode="decimal"
                      step="0.5"
                      min={range.min}
                      max={range.max}
                      value={measurementDrafts[key]}
                      onChange={(e) => handleFieldChange(key, e.target.value)}
                      onBlur={(e) => handleFieldBlur(key, e.target.value)}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? errorId : undefined}
                      className={cn(
                        "w-full h-10 px-3 border text-xs font-medium outline-none focus:border-[#111111]",
                        error ? "border-[#8a3b32]" : "border-[#e5e2dc]",
                      )}
                    />
                    {error && (
                      <p id={errorId} className="mt-1 text-[10.5px] leading-snug text-[#8a3b32]">
                        {error}
                      </p>
                    )}
                  </div>
                );
              })}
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
                onClick={() => {
                  const errors = showMeasurementErrors(measurementDrafts, unit);
                  if (Object.keys(errors).length > 0) {
                    notify("Enter measurements in a human range before calculating fit.", "error");
                    return;
                  }
                  const complete = parseValidMeasurements(measurementDrafts, unit);
                  if (!complete) {
                    notify("Enter all measurements before calculating fit.", "error");
                    return;
                  }
                  void runRecommendation(
                    selectedProductId,
                    unit,
                    preferredFit,
                    complete,
                  );
                }}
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

        {/* Center: Inspecting Size with the body model directly below */}
        <div className="lg:col-span-4 lg:col-start-5 lg:row-start-1 lg:row-span-2 lg:self-start flex flex-col gap-3">
        <div className="border border-[#e5e2dc] bg-[#faf9f7] px-6 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6b6862]">
                Inspecting Size
              </p>
              <h2 className="text-2xl font-medium text-[#111111] flex flex-wrap items-center gap-2 mt-1">
                <span>Size {inspectedSize}</span>
                {recommendation?.recommendedSize === inspectedSize && (
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] px-2 py-0.5 bg-[#3f5f46] text-white">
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
        </div>

        {/* 3D body model shaped by the entered measurements */}
        <div className="flex flex-col border border-[#e5e2dc] bg-[#faf9f7] px-6 pt-3 pb-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6b6862]">Body</p>
            <div className="flex border border-[#e5e2dc] bg-white">
              {(["women", "men"] as const).map((choice) => {
                const selected = (bodyChoice ?? (activeGarment?.gender === "men" ? "men" : "women")) === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setBodyChoice(choice)}
                    className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                      selected ? "bg-[#111111] text-white" : "text-[#6b6862]"
                    }`}
                  >
                    {choice === "women" ? "Women" : "Men"}
                  </button>
                );
              })}
            </div>
          </div>
          <FitModel3D
            zones={activeEval?.zones || []}
            gender={bodyChoice ?? (activeGarment?.gender === "men" ? "men" : "women")}
            inspectedSize={inspectedSize}
            activeZone={activeZone}
            onSelectZone={setActiveZone}
            measurements={measurements}
            unit={unit}
            garment={inspectedGarment}
            categorySlug={activeGarment?.categorySlug || activeGarment?.category}
            productImage={activeGarment?.image}
            productName={activeGarment?.productName}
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
        </div>

        {/* Right: Recommendation */}
        {recommendation && (
          <div className="lg:col-span-4 lg:col-start-9 lg:row-start-1 bg-[#111111] text-white p-6 space-y-3">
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

        {/* Right: Size Selector, Comparison & Try-On */}
        <div className="lg:col-span-4 lg:col-start-9 lg:row-start-2 space-y-6">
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

          {/* Local FASHN VTON v1.5 Virtual Try-On */}
          <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#111111] leading-snug">
                Virtual Try-On · FASHN VTON v1.5
              </p>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.12em] px-2 py-0.5 bg-white border border-[#e5e2dc] text-[#6b6862]">
                {engineStatus?.ready ? (engineStatus.cuda ? "GPU Ready" : "CPU Ready") : engineStatus?.loading ? "Loading" : "Offline"}
              </span>
            </div>
            <p className="text-[11px] text-[#6b6862] leading-relaxed">
              Runs the open-source FASHN VTON v1.5 model on your own computer. There is no per-image API fee. Upload a full-body photo to see this garment on you. CPU inference can take over an hour on this computer. No synthetic try-on image is shown if the model is offline.
            </p>
            {engineStatus?.message && (
              <p className="text-[11px] text-[#4a4844]">{engineStatus.message}</p>
            )}
            {activeGarment?.supportsVirtualTryOn === false && (
              <p className="text-[11px] text-[#4a4844]">
                This garment is available for size guidance, but it is not enabled for virtual try-on.
              </p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <label className="border border-dashed border-[#cfc9bf] bg-white min-h-[220px] flex flex-col items-center justify-center gap-2 cursor-pointer p-3">
                {personPreview ? (
                  <img src={personPreview} alt="Your try-on photo" className="w-full h-52 object-contain bg-[#f7f6f3]" />
                ) : (
                  <>
                    <Upload className="w-4 h-4 text-[#6b6862]" />
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                      Upload photo
                    </span>
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleTryOnPhoto} />
              </label>
              <div className="border border-[#e5e2dc] bg-white min-h-[220px] flex items-center justify-center p-3">
                {tryOnStatus.resultImageUrl ? (
                  <button
                    type="button"
                    onClick={() => setResultOpen(true)}
                    className="w-full cursor-pointer"
                    aria-label="View generated try-on image"
                  >
                    <img
                      src={resolveBackendMediaUrl(tryOnStatus.resultImageUrl)}
                      alt="Virtual try-on result"
                      className="w-full h-52 object-contain bg-[#f7f6f3]"
                    />
                  </button>
                ) : (
                  <span className="text-[11px] text-[#6b6862] text-center px-2">
                    {tryOnStatus.status === "queued" || tryOnStatus.status === "processing"
                      ? "Generating try-on..."
                      : "Result appears here"}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleDemoPersonPhoto()}
              className="text-[11px] underline text-[#111111]"
            >
              Use demo model photo
            </button>
            <label className="flex items-start gap-2 text-[11px] text-[#4a4844]">
              <input
                type="checkbox"
                checked={tryOnConsent}
                onChange={(e) => setTryOnConsent(e.target.checked)}
                className="mt-0.5"
              />
              I consent to this photo being processed on the WE FIVE try-on server.
            </label>
            <Button
              variant="outline"
              size="sm"
              fullWidth
              loading={tryOnStatus.status === "queued" || tryOnStatus.status === "processing"}
              disabled={activeGarment?.supportsVirtualTryOn === false}
              onClick={() => void handleTryOn()}
            >
              Generate Try-On
            </Button>
            {tryOnStatus.message && (
              <div className="flex items-start gap-2 bg-white border border-[#e5e2dc] p-3 text-[11px] text-[#4a4844]">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#6b6862]" />
                <span>{tryOnStatus.message}</span>
              </div>
            )}
            {tryOnStatus.resultImageUrl && (
              <div ref={resultRef} className="bg-white border border-[#e5e2dc] p-3 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                    Generated try-on
                  </p>
                  <button
                    type="button"
                    onClick={() => setResultOpen(true)}
                    className="text-[11px] underline text-[#111111]"
                  >
                    View full image
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setResultOpen(true)}
                  className="block w-full cursor-pointer"
                  aria-label="Open generated try-on image"
                >
                  <img
                    src={resolveBackendMediaUrl(tryOnStatus.resultImageUrl)}
                    alt="Generated virtual try-on"
                    className="w-full max-h-[520px] object-contain bg-[#f7f6f3]"
                  />
                </button>
              </div>
            )}
          </div>
          <Modal open={resultOpen && Boolean(tryOnStatus.resultImageUrl)} onClose={() => setResultOpen(false)} title="Generated try-on" size="lg">
            {tryOnStatus.resultImageUrl && (
              <img
                src={resolveBackendMediaUrl(tryOnStatus.resultImageUrl)}
                alt="Full generated virtual try-on"
                className="w-full max-h-[75vh] object-contain bg-[#f7f6f3]"
              />
            )}
          </Modal>
        </div>
      </div>
    </div>
  );
}
