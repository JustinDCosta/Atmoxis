"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";

import { formatShortTime } from "@/lib/weather";
import { formatDuration, minutesOfDay } from "@/lib/time";
import { useMotionEnabled } from "@/lib/client-preferences";

type SunArcProps = {
  now: string;
  sunrise: string;
  sunset: string;
  timezone: string;
};

const W = 280;
const H = 96;
const RX = 124;
const RY = 74;
const CX = W / 2;
const BASE = 86;
const ARC = `M${CX - RX} ${BASE} A${RX} ${RY} 0 0 1 ${CX + RX} ${BASE}`;

export function SunArc({ now, sunrise, sunset, timezone }: SunArcProps) {
  const motionEnabled = useMotionEnabled();
  const nowMin = minutesOfDay(now);
  const riseMin = minutesOfDay(sunrise);
  const setMin = minutesOfDay(sunset);

  const valid = nowMin !== null && riseMin !== null && setMin !== null && setMin > riseMin;
  const raw = valid ? (nowMin - riseMin) / (setMin - riseMin) : 0;
  const isDaylight = valid && raw >= 0 && raw <= 1;
  const target = Math.min(1, Math.max(0, raw));

  const progress = useMotionValue(0);
  const sunX = useTransform(progress, (p) => CX - RX * Math.cos(Math.PI * p));
  const sunY = useTransform(progress, (p) => BASE - RY * Math.sin(Math.PI * p));

  useEffect(() => {
    if (!motionEnabled) {
      progress.set(target);
      return;
    }
    const controls = animate(progress, target, {
      duration: 1.8,
      delay: 0.5,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [motionEnabled, progress, target]);

  let caption = "Sun times unavailable";
  if (valid && nowMin !== null && riseMin !== null && setMin !== null) {
    if (isDaylight) caption = `${formatDuration(setMin - nowMin)} of daylight left`;
    else if (nowMin < riseMin) caption = `Sunrise in ${formatDuration(riseMin - nowMin)}`;
    else caption = "The sun has set";
  }

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" aria-hidden="true">
        <line
          x1={CX - RX - 8}
          x2={CX + RX + 8}
          y1={BASE}
          y2={BASE}
          stroke="var(--rule-strong)"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={ARC}
          fill="none"
          stroke="var(--rule-strong)"
          strokeWidth={1}
          strokeDasharray="2 5"
          vectorEffect="non-scaling-stroke"
        />
        <motion.path
          d={ARC}
          fill="none"
          stroke={isDaylight ? "var(--signal)" : "var(--ink-soft)"}
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
          style={{ pathLength: progress }}
        />
        <motion.circle
          r={isDaylight ? 7 : 5}
          cx={sunX}
          cy={sunY}
          fill={isDaylight ? "var(--signal)" : "var(--paper)"}
          stroke={isDaylight ? "var(--signal)" : "var(--ink-soft)"}
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <figcaption className="mt-2 grid grid-cols-3 items-end gap-2 text-[0.8125rem]">
        <span className="text-ink-soft">
          Sunrise
          <span className="tabular block text-ink">{formatShortTime(sunrise, timezone)}</span>
        </span>
        <span className="text-center text-ink">{caption}</span>
        <span className="text-right text-ink-soft">
          Sunset
          <span className="tabular block text-ink">{formatShortTime(sunset, timezone)}</span>
        </span>
      </figcaption>
    </figure>
  );
}
