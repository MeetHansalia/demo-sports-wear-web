"use client";

import React from "react";
import { motion } from "framer-motion";
import type { ZoneFitResult } from "@/types/api";
import { FIT_STATUS_META } from "@/utils/format";

interface BodyFitIllustrationProps {
  zones: ZoneFitResult[];
  gender?: "women" | "men" | "unisex" | "accessories";
  activeZone: ZoneFitResult["zone"] | null;
  onSelectZone: (zone: ZoneFitResult["zone"]) => void;
}

export function BodyFitIllustration({
  zones,
  gender = "women",
  activeZone,
  onSelectZone,
}: BodyFitIllustrationProps) {
  const getZone = (name: ZoneFitResult["zone"]) =>
    zones.find((z) => z.zone === name);

  const shoulderMeta = getZone("shoulders")
    ? FIT_STATUS_META[getZone("shoulders")!.status]
    : FIT_STATUS_META.just_right;
  const chestMeta = getZone("chest")
    ? FIT_STATUS_META[getZone("chest")!.status]
    : FIT_STATUS_META.just_right;
  const waistMeta = getZone("waist")
    ? FIT_STATUS_META[getZone("waist")!.status]
    : FIT_STATUS_META.just_right;
  const hipMeta = getZone("hips")
    ? FIT_STATUS_META[getZone("hips")!.status]
    : FIT_STATUS_META.just_right;

  const isMen = gender === "men";

  return (
    <div className="relative w-full max-w-[360px] mx-auto select-none">
      <svg
        viewBox="0 0 360 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        role="img"
        aria-label="Interactive body fit illustration showing shoulder, chest, waist, and hip fit zones"
      >
        {/* Subtle technical grid lines */}
        <line x1="180" y1="20" x2="180" y2="500" stroke="#e5e2dc" strokeDasharray="3 4" />
        <line x1="40" y1="120" x2="320" y2="120" stroke="#f0ede8" strokeWidth="1" />
        <line x1="40" y1="182" x2="320" y2="182" stroke="#f0ede8" strokeWidth="1" />
        <line x1="40" y1="242" x2="320" y2="242" stroke="#f0ede8" strokeWidth="1" />
        <line x1="40" y1="305" x2="320" y2="305" stroke="#f0ede8" strokeWidth="1" />

        {/* Architectural minimalist silhouette */}
        <circle
          cx="180"
          cy="62"
          r="26"
          fill="#f2f0eb"
          stroke="#cfc9bf"
          strokeWidth="1.5"
        />
        <path
          d="M168 86 V106 H192 V86"
          fill="#f2f0eb"
          stroke="#cfc9bf"
          strokeWidth="1.5"
        />

        {/* Torso + Arms + Legs */}
        {isMen ? (
          <path
            d="M168 106 L112 122 L92 225 L110 230 L127 154 L132 238 L128 310 L132 478 H162 L176 335 H184 L198 478 H228 L232 310 L228 238 L233 154 L250 230 L268 225 L248 122 L192 106 Z"
            fill="#f7f6f3"
            stroke="#8e8980"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M168 106 L122 124 L104 224 L120 228 L134 156 L140 236 C125 268 122 288 126 312 L134 478 H162 L176 336 H184 L198 478 H226 L234 312 C238 288 235 268 220 236 L226 156 L240 228 L256 224 L238 124 L192 106 Z"
            fill="#f7f6f3"
            stroke="#8e8980"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        )}

        {/* Interactive Zone 1: Shoulders */}
        <g
          className="cursor-pointer"
          onClick={() => onSelectZone("shoulders")}
        >
          <motion.path
            d={
              isMen
                ? "M108 118 Q180 96 252 118 L244 140 Q180 120 116 140 Z"
                : "M118 120 Q180 100 242 120 L236 140 Q180 124 124 140 Z"
            }
            animate={{
              fill: shoulderMeta.svgFill,
              stroke: shoulderMeta.svgStroke,
              strokeWidth: activeZone === "shoulders" ? 2.4 : 1.5,
            }}
            transition={{ duration: 0.25 }}
          />
          <line x1="254" y1="120" x2="310" y2="120" stroke={shoulderMeta.svgStroke} strokeWidth="1.2" />
          <circle cx="254" cy="120" r="3.5" fill={shoulderMeta.svgStroke} />
        </g>

        {/* Interactive Zone 2: Chest */}
        <g
          className="cursor-pointer"
          onClick={() => onSelectZone("chest")}
        >
          <motion.path
            d={
              isMen
                ? "M127 160 H233 L228 202 H132 Z"
                : "M133 162 H227 L221 200 H139 Z"
            }
            animate={{
              fill: chestMeta.svgFill,
              stroke: chestMeta.svgStroke,
              strokeWidth: activeZone === "chest" ? 2.4 : 1.5,
            }}
            transition={{ duration: 0.25 }}
          />
          <line x1="50" y1="182" x2="132" y2="182" stroke={chestMeta.svgStroke} strokeWidth="1.2" />
          <circle cx="132" cy="182" r="3.5" fill={chestMeta.svgStroke} />
        </g>

        {/* Interactive Zone 3: Waist */}
        <g
          className="cursor-pointer"
          onClick={() => onSelectZone("waist")}
        >
          <motion.path
            d={
              isMen
                ? "M131 224 H229 L228 258 H132 Z"
                : "M140 226 H220 L224 256 H136 Z"
            }
            animate={{
              fill: waistMeta.svgFill,
              stroke: waistMeta.svgStroke,
              strokeWidth: activeZone === "waist" ? 2.4 : 1.5,
            }}
            transition={{ duration: 0.25 }}
          />
          <line x1="226" y1="242" x2="310" y2="242" stroke={waistMeta.svgStroke} strokeWidth="1.2" />
          <circle cx="226" cy="242" r="3.5" fill={waistMeta.svgStroke} />
        </g>

        {/* Interactive Zone 4: Hips */}
        <g
          className="cursor-pointer"
          onClick={() => onSelectZone("hips")}
        >
          <motion.path
            d={
              isMen
                ? "M127 284 H233 L230 326 H130 Z"
                : "M126 280 H234 L228 328 H132 Z"
            }
            animate={{
              fill: hipMeta.svgFill,
              stroke: hipMeta.svgStroke,
              strokeWidth: activeZone === "hips" ? 2.4 : 1.5,
            }}
            transition={{ duration: 0.25 }}
          />
          <line x1="50" y1="305" x2="128" y2="305" stroke={hipMeta.svgStroke} strokeWidth="1.2" />
          <circle cx="128" cy="305" r="3.5" fill={hipMeta.svgStroke} />
        </g>

        {/* SVG Labels */}
        <text x="314" y="114" textAnchor="end" className="text-[9.5px] font-semibold uppercase tracking-[0.14em]" fill="#111111">
          Shoulders
        </text>
        <text x="314" y="133" textAnchor="end" className="text-[10px] font-medium" fill={shoulderMeta.svgStroke}>
          {shoulderMeta.shortLabel}
        </text>

        <text x="46" y="176" textAnchor="start" className="text-[9.5px] font-semibold uppercase tracking-[0.14em]" fill="#111111">
          Chest
        </text>
        <text x="46" y="196" textAnchor="start" className="text-[10px] font-medium" fill={chestMeta.svgStroke}>
          {chestMeta.shortLabel}
        </text>

        <text x="314" y="236" textAnchor="end" className="text-[9.5px] font-semibold uppercase tracking-[0.14em]" fill="#111111">
          Waist
        </text>
        <text x="314" y="256" textAnchor="end" className="text-[10px] font-medium" fill={waistMeta.svgStroke}>
          {waistMeta.shortLabel}
        </text>

        <text x="46" y="299" textAnchor="start" className="text-[9.5px] font-semibold uppercase tracking-[0.14em]" fill="#111111">
          Hips
        </text>
        <text x="46" y="319" textAnchor="start" className="text-[10px] font-medium" fill={hipMeta.svgStroke}>
          {hipMeta.shortLabel}
        </text>
      </svg>
    </div>
  );
}
