"use client";

import { memo } from "react";
import { motion } from "framer-motion";

export function WeekElevenInvestmentScaleVisual({
  year,
  cost,
  annualBenefit,
  accumulatedBenefit,
  tilt,
  coinCount,
  yearLabel,
  costLabel,
  accumulatedLabel,
  reducedMotion = false,
  className,
}: {
  year: number;
  cost: string;
  annualBenefit: string;
  accumulatedBenefit: string;
  tilt: number;
  coinCount: number;
  yearLabel: string;
  costLabel: string;
  accumulatedLabel: string;
  reducedMotion?: boolean;
  className?: string;
}) {
  const movement = reducedMotion ? 0 : tilt;
  const coins = Array.from({ length: Math.max(0, Math.min(10, coinCount)) }, (_, index) => ({
    x: ((index % 6) - 2.5) * 15,
    y: index < 6 ? 101 : 112,
  }));

  return (
    <svg className={className} viewBox="0 0 620 300" role="img" aria-label={`${yearLabel} ${year}`}>
      <defs>
        <linearGradient id="week11ScaleBeam" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#a9c8d2" />
          <stop offset="1" stopColor="#62899b" />
        </linearGradient>
        <linearGradient id="week11ScaleGold" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff4d4" />
          <stop offset="1" stopColor="#efcb7d" />
        </linearGradient>
        <linearGradient id="week11ScaleMint" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e4faee" />
          <stop offset="1" stopColor="#a8dfc2" />
        </linearGradient>
        <filter id="week11ScaleShadow" x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#426b7d" floodOpacity=".16" />
        </filter>
      </defs>

      <g filter="url(#week11ScaleShadow)">
        <rect x="254" y="13" width="112" height="42" rx="21" fill="#fff" stroke="#d7e7ed" strokeWidth="2" />
        <text x="310" y="30" textAnchor="middle" fill="#637b8c" fontSize="10" fontWeight="700">{yearLabel}</text>
        <text x="310" y="47" textAnchor="middle" fill="#36576b" fontSize="15" fontWeight="900">{year}</text>
      </g>

      <motion.g animate={{ rotate: movement }} transition={{ type: "spring", stiffness: 90, damping: 16 }} style={{ transformBox: "view-box", transformOrigin: "310px 108px" }}>
        <rect x="92" y="101" width="436" height="13" rx="7" fill="url(#week11ScaleBeam)" />
        <circle cx="100" cy="107" r="5" fill="#456b7d" />
        <circle cx="520" cy="107" r="5" fill="#456b7d" />

        <ScalePan x={100} costLabel={costLabel} value={cost} fill="url(#week11ScaleGold)" coins={[]} tilt={movement} reducedMotion={reducedMotion} />
        <ScalePan x={520} costLabel={accumulatedLabel} value={accumulatedBenefit} fill="url(#week11ScaleMint)" coins={coins} tilt={movement} reducedMotion={reducedMotion} secondary={annualBenefit} />
      </motion.g>

      <circle cx="310" cy="108" r="22" fill="#d9edf1" stroke="#729aaa" strokeWidth="7" />
      <circle cx="310" cy="108" r="7" fill="#fff" />
      <path d="M310 132 L310 238" stroke="url(#week11ScaleBeam)" strokeWidth="18" strokeLinecap="round" />
      <path d="M217 246 Q310 232 403 246 L420 260 Q310 276 200 260 Z" fill="url(#week11ScaleBeam)" filter="url(#week11ScaleShadow)" />
    </svg>
  );
}

function ScalePan({
  x,
  costLabel,
  value,
  fill,
  coins,
  tilt,
  reducedMotion,
  secondary,
}: {
  x: number;
  costLabel: string;
  value: string;
  fill: string;
  coins: Array<{ x: number; y: number }>;
  tilt: number;
  reducedMotion: boolean;
  secondary?: string;
}) {
  return (
    <g transform={`translate(${x} 107)`}>
      <path d="M-39 0 L-34 49 M39 0 L34 49" stroke="#819eaa" strokeWidth="3" strokeLinecap="round" />
      <motion.g animate={{ rotate: reducedMotion ? 0 : -tilt }} transition={{ type: "spring", stiffness: 110, damping: 18 }} style={{ transformBox: "fill-box", transformOrigin: "center top" }}>
        <path d="M-70 48 Q-64 105 0 118 Q64 105 70 48 L57 89 Q0 111 -57 89 Z" fill={fill} stroke={x === 100 ? "#d8b464" : "#91c9ab"} strokeWidth="3" />
        <path d="M-65 52 Q0 68 65 52" fill="none" stroke="#ffffff" strokeOpacity=".75" strokeWidth="3" />
        <text x="0" y="69" textAnchor="middle" fill="#5a7281" fontSize="10" fontWeight="700">{costLabel}</text>
        <text x="0" y="86" textAnchor="middle" fill="#29485b" fontSize="14" fontWeight="900" textLength="120" lengthAdjust="spacingAndGlyphs">{value}</text>
        {secondary && <text x="0" y="100" textAnchor="middle" fill="#698092" fontSize="8" fontWeight="700">{secondary}</text>}
        {coins.map((coin, index) => (
          <motion.g key={index} initial={{ y: reducedMotion ? 0 : -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: reducedMotion ? 0 : index * .04, duration: .24 }}>
            <circle cx={coin.x} cy={coin.y} r="5" fill="#f6c557" stroke="#d69a31" strokeWidth="1.5" />
            <path d={`M${coin.x - 2} ${coin.y}h4`} stroke="#9b6b1e" strokeWidth="1" />
          </motion.g>
        ))}
      </motion.g>
    </g>
  );
}

export const WeekElevenQualityLineVisual = memo(function WeekElevenQualityLineVisual({
  lineId,
  total,
  good,
  active,
  resultReady,
  reducedMotion,
  goodLabel,
  rejectLabel,
  onProductComplete,
  className,
}: {
  lineId: "A" | "B";
  total: number;
  good: number;
  active: boolean;
  resultReady: boolean;
  reducedMotion: boolean;
  goodLabel: string;
  rejectLabel: string;
  onProductComplete?: (index: number, isGood: boolean) => void;
  className?: string;
}) {
  const beltStart = 27;
  const beltGap = 18;
  const gateX = 410;
  const speed = 360;
  const entries = Array.from({ length: total }, (_, index) => {
    const isGood = index < good;
    const slotIndex = isGood ? index : index - good;
    const column = slotIndex % 6;
    const row = Math.floor(slotIndex / 6);
    return {
      index,
      isGood,
      startX: beltStart + index * beltGap,
      exitX: 444 + column * 16,
      exitY: isGood ? 49 + row * 19 : 166 + row * 18,
    };
  });

  return (
    <svg className={className ?? "week-eleven-quality-svg"} viewBox="0 0 560 220" role="img" aria-label={`${lineId}: ${good}/${total}`}>
      <defs>
        <pattern id={`week11BeltPattern${lineId}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="12" height="24" fill="#edf4f5" />
          <rect x="12" width="12" height="24" fill="#e2edef" />
        </pattern>
        <linearGradient id={`week11Scan${lineId}`} x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="#7bd5bf" stopOpacity="0" />
          <stop offset=".5" stopColor="#53cbaa" stopOpacity=".75" />
          <stop offset="1" stopColor="#7bd5bf" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x="12" y="79" width="408" height="64" rx="18" fill="#e7f2f1" stroke="#c9dfdd" strokeWidth="2" />
      <rect x="20" y="89" width="390" height="43" rx="12" fill={`url(#week11BeltPattern${lineId})`} />
      <path d="M22 139H410" stroke="#a7c2c2" strokeWidth="5" strokeLinecap="round" />
      {Array.from({ length: 16 }, (_, index) => <circle key={index} cx={31 + index * 24} cy="139" r="3" fill="#829fa1" />)}

      <g>
        <rect x="430" y="27" width="120" height="78" rx="14" fill="#e8f8ef" stroke="#9ed4b8" strokeWidth="2" />
        <text x="440" y="43" fill="#398365" fontSize="9" fontWeight="900">✓ {goodLabel}</text>
        <rect x="430" y="135" width="120" height="70" rx="14" fill="#fff0ee" stroke="#e6aaa4" strokeWidth="2" />
        <text x="440" y="151" fill="#b65e56" fontSize="9" fontWeight="900">× {rejectLabel}</text>
      </g>

      {entries.map(({ index, isGood, startX, exitX, exitY }) => {
        const distance = exitX - startX;
        const duration = Math.max(.18, distance / speed);
        const gateProgress = Math.max(0, Math.min(1, (gateX - startX) / distance));
        const times: [number, number, number] = [0, gateProgress, 1];
        const finalFill = isGood ? "#8bd2ac" : "#edaaa4";
        return (
          <motion.g
            key={`${lineId}-${index}`}
            initial={false}
            animate={active ? { x: [startX, gateX, exitX], y: [111, 111, exitY], opacity: [1, 1, 0] } : { x: startX, y: 111, opacity: 1 }}
            transition={active && !reducedMotion ? { duration, ease: "linear", times } : { duration: 0 }}
            onAnimationComplete={active ? () => onProductComplete?.(index, isGood) : undefined}
          >
            <motion.rect x="-7" y="-7" width="14" height="14" rx="3" strokeWidth="1.5" stroke={resultReady ? (isGood ? "#58a77b" : "#ce7770") : "#d6a75a"} fill={resultReady ? finalFill : "#f4c66e"} animate={active ? { fill: ["#f4c66e", "#f4c66e", finalFill] } : undefined} transition={active && !reducedMotion ? { duration, ease: "linear", times } : undefined} />
            {(resultReady || active) && <motion.text x="0" y="3.5" textAnchor="middle" fontSize="10" fontWeight="900" fill={isGood ? "#26724e" : "#a24640"} initial={false} animate={active ? { opacity: [0, 0, 1] } : { opacity: resultReady ? 1 : 0 }} transition={active && !reducedMotion ? { duration, ease: "linear", times } : { duration: 0 }}>{isGood ? "✓" : "×"}</motion.text>}
          </motion.g>
        );
      })}

      <g>
        <path d="M389 72V55Q389 48 396 48H430V196H396Q389 196 389 189V171" fill="#d8eeeb" fillOpacity=".82" stroke="#74a9a8" strokeWidth="4" />
        <text x="408" y="66" textAnchor="middle" fill="#477b80" fontSize="9" fontWeight="900">QC</text>
        {active && !reducedMotion && !resultReady && <motion.rect x="402" y="75" width="12" height="93" rx="6" fill={`url(#week11Scan${lineId})`} animate={{ x: [-9, 10, -9], opacity: [.35, .9, .35] }} transition={{ duration: .42, repeat: Infinity, ease: "easeInOut" }} />}
      </g>
    </svg>
  );
});
