import React, { memo } from "react";

/*
 * The bag is drawn in two halves on the same 240 x 300 canvas so a product can
 * sit between them: BagBack (interior, rear strap) and BagFront (faces, front strap).
 */

const VIEW_BOX = "0 0 240 300";
const SVG_CLASS = "block h-auto w-full overflow-visible";

// Flat face coordinates mapped onto the angled front (130 x 166) and side (46 x 166).
const FRONT_PLANE = "matrix(1 0.1077 0 1 24 114)";
const SIDE_PLANE = "matrix(1 -0.6087 0 1 154 128)";

function Strap({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke="#5f7700" strokeWidth="9.5" />
      <path d={d} stroke="#ccff00" strokeWidth="7" />
      <path d={d} stroke="#8fb300" strokeWidth="1.1" strokeDasharray="3 2.4" />
    </g>
  );
}

function StrapAnchor({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 16)`}>
      <rect x="-6.5" width="13" height="19" rx="1.2" fill="#ccff00" stroke="#5f7700" strokeWidth="1" />
      <path
        d="M-4 3 H4 V16 H-4 Z M-4 3 L4 16 M4 3 L-4 16"
        fill="none"
        stroke="#5f7700"
        strokeWidth="0.9"
        strokeDasharray="2 1.2"
      />
    </g>
  );
}

export const BagBack = memo(function BagBack() {
  return (
    <svg aria-hidden="true" viewBox={VIEW_BOX} className={SVG_CLASS}>
      <defs>
        <linearGradient id="bag-inner-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9e600" />
          <stop offset="1" stopColor="#4c6000" />
        </linearGradient>
        <linearGradient id="bag-inner-left" x1="1" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#8bad00" />
          <stop offset="1" stopColor="#364400" />
        </linearGradient>
      </defs>

      <path d="M70 86 L200 100 L154 128 L70 119 Z" fill="url(#bag-inner-back)" />
      <path d="M24 114 L70 86 L70 119 Z" fill="url(#bag-inner-left)" />
      <path d="M24 114 L70 86 L200 100" fill="none" stroke="#4a4f46" strokeWidth="2.4" strokeLinejoin="round" />
      <Strap d="M102 108 C100 8 168 14 168 115" />
    </svg>
  );
});

export const BagFront = memo(function BagFront() {
  return (
    <svg aria-hidden="true" viewBox={VIEW_BOX} className={SVG_CLASS}>
      <defs>
        <linearGradient id="bag-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3d423a" />
          <stop offset="0.5" stopColor="#292d27" />
          <stop offset="1" stopColor="#191c18" />
        </linearGradient>
        <linearGradient id="bag-side-near" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#171a16" />
          <stop offset="1" stopColor="#0f110e" />
        </linearGradient>
        <linearGradient id="bag-side-far" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2b2f29" />
          <stop offset="1" stopColor="#1c1f1a" />
        </linearGradient>
        <linearGradient id="bag-sheen" x1="0" y1="0" x2="1" y2="0.7">
          <stop offset="0.2" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.38" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="bag-front-clip">
          <rect width="130" height="166" />
        </clipPath>
        <filter id="bag-shadow" x="-30%" y="-20%" width="160%" height="150%">
          <feDropShadow dx="2" dy="12" stdDeviation="8" floodColor="#000000" floodOpacity="0.38" />
        </filter>
      </defs>

      <g filter="url(#bag-shadow)">
        <g transform={SIDE_PLANE}>
          <rect width="23.5" height="166" fill="url(#bag-side-near)" />
          <rect x="23" width="23" height="166" fill="url(#bag-side-far)" />
          <path d="M0 166 L23 132 L46 166 Z" fill="#121411" />
          <path d="M0 166 L23 132 L46 166 M23 0 V132" fill="none" stroke="#454a41" strokeWidth="0.9" />
          <rect y="146" width="46" height="7" fill="#8fb300" />
          <path d="M0 0 H46 V166" fill="none" stroke="#5c6256" strokeWidth="1.3" />
        </g>

        <g transform={FRONT_PLANE}>
          <g clipPath="url(#bag-front-clip)">
            <rect width="130" height="166" fill="url(#bag-front)" />
            {/* Oversized tone-on-tone W, cropped by the edge of the bag */}
            <path
              d="M7 9.5 L11.2 22.5 L16 12.5 L20.8 22.5 L25 9.5"
              transform="translate(-22 -28) scale(7.4)"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.05"
              strokeWidth="3"
            />
            <rect width="130" height="166" fill="url(#bag-sheen)" />
            <rect y="146" width="130" height="7" fill="#ccff00" />
          </g>

          <path d="M0 11 H130" stroke="#7b8274" strokeWidth="0.9" strokeDasharray="3.2 2.4" />
          <path d="M0 166 V0 H130" fill="none" stroke="#8a9183" strokeWidth="1.5" />
          <path d="M130 0 V166" stroke="#0b0c0a" strokeWidth="1.2" />

          {/* Boxed W mark, same paths as WeFiveLogo */}
          <g transform="translate(46 51) scale(1.19)" fill="none" stroke="#f3f4ee">
            <rect x="1.5" y="1.5" width="29" height="29" strokeWidth="1.5" />
            <path d="M7 9.5 L11.2 22.5 L16 12.5 L20.8 22.5 L25 9.5" strokeWidth="1.9" strokeLinecap="square" />
            <path d="M12.5 25.2 H19.5" stroke="#ccff00" strokeWidth="1.5" />
          </g>
          <text
            x="66.7"
            y="116"
            textAnchor="middle"
            fill="#f3f4ee"
            fontSize="16.5"
            fontWeight="600"
            letterSpacing="3.4"
          >
            WE FIVE
          </text>

          <StrapAnchor x={32} />
          <StrapAnchor x={98} />
        </g>

        <Strap d="M56 136 C54 36 122 42 122 143" />
      </g>
    </svg>
  );
});
