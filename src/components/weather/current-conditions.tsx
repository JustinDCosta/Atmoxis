"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

import { AnimatedNumber } from "@/components/motion/animated-number";
import { BookmarkIcon } from "@/components/ui/icons";
import { IsobarLabel, Isobars } from "@/components/weather/isobars";
import { SkyIllustration } from "@/components/weather/sky-illustration";
import { SunArc } from "@/components/weather/sun-arc";
import {
  formatMonthDay,
  formatShortTime,
  formatWeekday,
  type TemperatureUnit,
  toTemperatureUnit,
  type WeatherReport,
} from "@/lib/weather";

type CurrentConditionsProps = {
  report: WeatherReport;
  unit: TemperatureUnit;
  isSaved: boolean;
  onToggleSave: () => void;
};

const EASE = [0.22, 1, 0.36, 1] as const;

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const rise: Variants = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { duration: 0.7, ease: EASE } },
};

// Each line rises out of its own mask, in reading order.
function Line({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={`block overflow-hidden ${className ?? ""}`}>
      <motion.span variants={rise} className="block">
        {children}
      </motion.span>
    </span>
  );
}

function degrees(value: number, unit: TemperatureUnit): string {
  return `${Math.round(toTemperatureUnit(value, unit))}°`;
}

export function CurrentConditions({
  report,
  unit,
  isSaved,
  onToggleSave,
}: CurrentConditionsProps) {
  const { current, location } = report;
  const tz = location.timezone;
  const region = [location.region, location.country].filter(Boolean).join(", ");
  const localTime = `${formatWeekday(current.time, tz)} ${formatMonthDay(current.time, tz)}, ${formatShortTime(current.time, tz)}`;

  const sentence = `${current.condition}. Feels like ${degrees(current.feelsLike, unit)}, with a high of ${degrees(current.high, unit)} and a low of ${degrees(current.low, unit)} today.`;

  return (
    <motion.div
      key={location.id}
      initial="hidden"
      animate="show"
      variants={stagger}
      className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-8"
    >
      <div className="min-w-0 lg:col-span-7 lg:pt-4">
        <Line className="text-sm text-ink-soft">
          <span className="tabular">{localTime}</span> local time
        </Line>

        <div className="mt-3 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="display-type overflow-hidden text-[2.25rem] leading-[1.05] text-ink sm:text-5xl">
              <motion.span variants={rise} className="block break-words">
                {location.name}
              </motion.span>
            </h1>
            <Line className="mt-1 text-ink-soft">{region}</Line>
          </div>

          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={isSaved}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-control)] border border-rule px-3 text-sm font-medium text-ink transition-colors hover:border-rule-strong hover:bg-sheet active:bg-rule/60"
          >
            <motion.span
              key={String(isSaved)}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 600, damping: 18 }}
              className={isSaved ? "inline-flex text-signal" : "inline-flex text-ink-soft"}
            >
              <BookmarkIcon size={18} filled={isSaved} />
            </motion.span>
            {isSaved ? "Saved" : "Save place"}
          </button>
        </div>

        <p
          className="display-type mt-6 flex items-start overflow-hidden leading-[0.85] text-ink"
          aria-label={`${Math.round(toTemperatureUnit(current.temperature, unit))} degrees ${unit === "c" ? "Celsius" : "Fahrenheit"}`}
        >
          <motion.span variants={rise} className="flex items-start" aria-hidden="true">
            <AnimatedNumber
              value={toTemperatureUnit(current.temperature, unit)}
              className="tabular text-[clamp(6rem,19vw,10.5rem)] font-light"
            />
            <span className="mt-[0.5em] text-[clamp(1.75rem,4vw,2.5rem)] text-ink-soft">
              °{unit.toUpperCase()}
            </span>
          </motion.span>
        </p>

        <Line className="mt-5 max-w-[34ch] text-lg leading-snug text-ink sm:text-xl">
          {sentence}
        </Line>
      </div>

      <motion.div
        variants={{
          hidden: { opacity: 0, y: 16 },
          show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
        }}
        className="sheet relative overflow-hidden lg:col-span-5"
      >
        <Isobars className="pointer-events-none absolute inset-0 h-full w-full" />
        <IsobarLabel pressure={current.pressure} />
        <div className="relative flex flex-col items-center px-5 pb-5 pt-6 sm:px-8">
          <SkyIllustration
            theme={current.theme}
            conditionCode={current.conditionCode}
            isDay={current.isDay}
            animated
            title={current.condition}
            className="h-40 w-48 sm:h-48 sm:w-56"
          />
          <div className="mt-4 w-full max-w-[320px]">
            <SunArc
              now={current.time}
              sunrise={current.sunrise}
              sunset={current.sunset}
              timezone={tz}
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
