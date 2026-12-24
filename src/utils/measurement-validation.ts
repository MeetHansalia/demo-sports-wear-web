import type { BodyMeasurements, MeasurementUnit } from "@/types/api";
import { cmToIn, inToCm } from "@/utils/format";

export const MEASUREMENT_KEYS: (keyof BodyMeasurements)[] = [
  "height",
  "weight",
  "chest",
  "waist",
  "hip",
  "shoulder",
];

type Range = { min: number; max: number };

const METRIC_RANGES: Record<keyof BodyMeasurements, Range> = {
  height: { min: 120, max: 220 },
  weight: { min: 30, max: 250 },
  shoulder: { min: 28, max: 65 },
  chest: { min: 60, max: 160 },
  waist: { min: 50, max: 160 },
  hip: { min: 60, max: 180 },
};

const FIELD_LABELS: Record<keyof BodyMeasurements, string> = {
  height: "height",
  weight: "weight",
  shoulder: "shoulder measurement",
  chest: "chest / bust measurement",
  waist: "waist measurement",
  hip: "hip measurement",
};

const LBS_PER_KG = 2.20462;
const MIN_BMI = 12;
const MAX_BMI = 70;

export type MeasurementDrafts = Record<keyof BodyMeasurements, string>;
export type MeasurementErrors = Partial<Record<keyof BodyMeasurements, string>>;

function unitLabel(field: keyof BodyMeasurements, unit: MeasurementUnit): string {
  if (field === "weight") return unit === "cm" ? "kg" : "lbs";
  return unit;
}

export function getMeasurementRange(
  field: keyof BodyMeasurements,
  unit: MeasurementUnit,
): Range {
  const metric = METRIC_RANGES[field];
  if (unit === "cm") return metric;
  if (field === "weight") {
    return {
      min: Math.round(metric.min * LBS_PER_KG),
      max: Math.round(metric.max * LBS_PER_KG),
    };
  }
  return { min: cmToIn(metric.min), max: cmToIn(metric.max) };
}

export function validateMeasurementField(
  field: keyof BodyMeasurements,
  raw: string,
  unit: MeasurementUnit,
): string | null {
  const trimmed = raw.trim();
  const label = FIELD_LABELS[field];
  if (trimmed === "") return `Enter your ${label}.`;
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return `Enter a number for ${label}.`;
  const range = getMeasurementRange(field, unit);
  if (value < range.min || value > range.max) {
    return `${label[0].toUpperCase()}${label.slice(1)} must be between ${range.min} and ${range.max} ${unitLabel(field, unit)}.`;
  }
  return null;
}

function toMetric(
  field: keyof BodyMeasurements,
  value: number,
  unit: MeasurementUnit,
): number {
  if (unit === "cm") return value;
  if (field === "weight") return value / LBS_PER_KG;
  return inToCm(value);
}

export function validateMeasurementDrafts(
  drafts: MeasurementDrafts,
  unit: MeasurementUnit,
): MeasurementErrors {
  const errors: MeasurementErrors = {};
  const parsed = {} as BodyMeasurements;

  for (const key of MEASUREMENT_KEYS) {
    const error = validateMeasurementField(key, drafts[key], unit);
    if (error) {
      errors[key] = error;
      continue;
    }
    parsed[key] = Number(drafts[key].trim());
  }

  if (Object.keys(errors).length > 0) return errors;

  const heightCm = toMetric("height", parsed.height, unit);
  const compared: (keyof BodyMeasurements)[] = ["shoulder", "chest", "waist", "hip"];
  for (const key of compared) {
    if (toMetric(key, parsed[key], unit) >= heightCm) {
      errors[key] = `${FIELD_LABELS[key][0].toUpperCase()}${FIELD_LABELS[key].slice(1)} must be smaller than height.`;
    }
  }

  const weightKg = toMetric("weight", parsed.weight, unit);
  const bmi = weightKg / (heightCm / 100) ** 2;
  if (bmi < MIN_BMI || bmi > MAX_BMI) {
    errors.weight = "Enter a weight that matches this height.";
  }

  return errors;
}

export function parseValidMeasurements(
  drafts: MeasurementDrafts,
  unit: MeasurementUnit,
): BodyMeasurements | null {
  if (Object.keys(validateMeasurementDrafts(drafts, unit)).length > 0) return null;
  return {
    height: Number(drafts.height.trim()),
    weight: Number(drafts.weight.trim()),
    chest: Number(drafts.chest.trim()),
    waist: Number(drafts.waist.trim()),
    hip: Number(drafts.hip.trim()),
    shoulder: Number(drafts.shoulder.trim()),
  };
}

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

export function validatePhotoFile(file: File): string | null {
  if (!file.type.startsWith("image/")) return "Upload an image file.";
  if (file.size > MAX_PHOTO_BYTES) return "Upload an image smaller than 8 MB.";
  return null;
}
