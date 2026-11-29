"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { AnimatedNumber } from "@/components/motion/animated-number";
import {
  toCompassDirection,
  type CurrentWeather,
  type TemperatureUnit,
  toTemperatureUnit,
} from "@/lib/weather";

type ReadingsStripProps = {
  current: CurrentWeather;
  unit: TemperatureUnit;
};

const EASE = [0.22, 1, 0.36, 1] as const;

// WHO UV index bands.
function uvBand(index: number): string {
  if (index < 3) return "Low";
  if (index < 6) return "Moderate";
  if (index < 8) return "High";
  if (index < 11) return "Very high";
  return "Extreme";
}

function Reading({
  label,
  value,
  unitLabel,
  detail,
  visual,
  index,
}: {
  label: string;
  value: ReactNode;
  unitLabel?: string;
  detail: ReactNode;
  visual?: ReactNode;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 + index * 0.06, ease: EASE }}
      className="flex min-w-0 flex-col gap-1 bg-paper px-4 py-5"
    >
      <dt className="text-[0.8125rem] text-ink-soft">{label}</dt>
      <dd className="flex items-end justify-between gap-2">
        <span className="display-type text-[1.75rem] leading-none text-ink">
          {value}
          {unitLabel ? (
            <span className="ml-1 font-sans text-sm text-ink-soft">{unitLabel}</span>
          ) : null}
        </span>
        {visual}
      </dd>
      <dd className="text-[0.8125rem] text-ink-soft">{detail}</dd>
    </motion.div>
  );
}

function Bar({ fraction, tone = "cold" }: { fraction: number; tone?: "cold" | "signal" }) {
  return (
    <span className="relative mb-1 block h-1 w-12 shrink-0 bg-rule" aria-hidden="true">
      <motion.span
        className={`absolute inset-y-0 left-0 block ${tone === "cold" ? "bg-cold" : "bg-signal"}`}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(1, Math.max(0, fraction)) * 100}%` }}
        transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
      />
    </span>
  );
}

function Compass({ direction }: { direction: number }) {
  // Meteorological direction is where wind comes from; the needle shows where it goes.
  const heading = (direction + 180) % 360;
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="none" stroke="var(--rule-strong)" strokeWidth="1" />
      <text x="16" y="9" textAnchor="middle" fontSize="7" fontWeight="600" fill="var(--ink-soft)">
        N
      </text>
      <motion.g
        initial={{ rotate: heading - 120 }}
        animate={{ rotate: heading }}
        transition={{ type: "spring", stiffness: 60, damping: 9, delay: 0.5 }}
      >
        <path d="M16 11 19 18h-6L16 11Z" fill="var(--signal)" />
        <path d="M16 25 13 18h6L16 25Z" fill="var(--rule-strong)" />
      </motion.g>
    </svg>
  );
}

export function ReadingsStrip({ current, unit }: ReadingsStripProps) {
  const feelsDiff = Math.round(
    toTemperatureUnit(current.feelsLike, unit) - toTemperatureUnit(current.temperature, unit),
  );
  const feelsDetail =
    feelsDiff === 0
      ? "Same as the air"
      : `${Math.abs(feelsDiff)}° ${feelsDiff < 0 ? "colder" : "warmer"} than the air`;
  const compass = toCompassDirection(current.windDirection);

  return (
    <dl className="grid grid-cols-2 gap-px border-y border-rule bg-rule sm:grid-cols-3 lg:grid-cols-6">
      <Reading
        index={0}
        label="Feels like"
        value={
          <>
            <AnimatedNumber value={toTemperatureUnit(current.feelsLike, unit)} className="tabular" />°
          </>
        }
        detail={feelsDetail}
      />
      <Reading
        index={1}
        label="Humidity"
        value={<AnimatedNumber value={current.humidity} className="tabular" />}
        unitLabel="%"
        visual={<Bar fraction={current.humidity / 100} />}
        detail={current.humidity >= 80 ? "Damp air" : current.humidity <= 30 ? "Dry air" : "Comfortable"}
      />
      <Reading
        index={2}
        label="Wind"
        value={<AnimatedNumber value={current.windSpeed} className="tabular" />}
        unitLabel="km/h"
        visual={<Compass direction={current.windDirection} />}
        detail={`From the ${compass}`}
      />
      <Reading
        index={3}
        label="Pressure"
        value={<AnimatedNumber value={current.pressure} className="tabular" />}
        unitLabel="hPa"
        detail="Measured at ground level"
      />
      <Reading
        index={4}
        label="Visibility"
        value={
          <AnimatedNumber
            value={current.visibilityKm}
            format={(v) => (v >= 10 ? Math.round(v).toString() : v.toFixed(1))}
            className="tabular"
          />
        }
        unitLabel="km"
        detail={current.visibilityKm < 1 ? "Poor, take care on roads" : current.visibilityKm < 5 ? "Hazy" : "Clear view"}
      />
      <Reading
        index={5}
        label="UV index"
        value={
          <AnimatedNumber
            value={current.uvIndex}
            format={(v) => v.toFixed(1)}
            className="tabular"
          />
        }
        visual={<Bar fraction={current.uvIndex / 11} tone="signal" />}
        detail={uvBand(current.uvIndex)}
      />
    </dl>
  );
}
