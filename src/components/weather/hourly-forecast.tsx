"use client";

import { motion } from "framer-motion";
import { useMemo, useRef } from "react";

import { ArrowDownIcon } from "@/components/ui/icons";
import { SkyIllustration } from "@/components/weather/sky-illustration";
import {
  formatHourLabel,
  type DailyForecastEntry,
  type HourlyForecastEntry,
  type TemperatureUnit,
  toTemperatureUnit,
} from "@/lib/weather";
import { minutesOfDay, smoothOpenPath } from "@/lib/time";
import { cn } from "@/lib/utils";

type HourlyForecastProps = {
  hourly: HourlyForecastEntry[];
  timezone: string;
  temperatureUnit: TemperatureUnit;
  daily: DailyForecastEntry[];
};

const COL = 68;
const LINE_H = 108;
const LINE_PAD = 26;
const RAIN_H = 52;
const EASE = [0.22, 1, 0.36, 1] as const;

/*
  One continuous timeline: hour and sky on top, the temperature line in
  the middle, chance of rain as bars underneath. Columns share a width so
  every row lines up, and the strip scrolls sideways on small screens.
*/
export function HourlyForecast({
  hourly,
  timezone,
  temperatureUnit,
  daily,
}: HourlyForecastProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const width = hourly.length * COL;

  const { points, path, temps } = useMemo(() => {
    const values = hourly.map((entry) => toTemperatureUnit(entry.temperature, temperatureUnit));
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = Math.max(1, max - min);
    const pts = values.map<[number, number]>((value, index) => [
      index * COL + COL / 2,
      LINE_PAD + (1 - (value - min) / span) * (LINE_H - LINE_PAD * 2),
    ]);
    return { points: pts, path: smoothOpenPath(pts), temps: values };
  }, [hourly, temperatureUnit]);

  const lineKey = hourly[0]?.time ?? "empty";

  function scrollByColumns(columns: number) {
    scrollerRef.current?.scrollBy({ left: columns * COL, behavior: "smooth" });
  }

  if (hourly.length === 0) {
    return <p className="text-ink-soft">No hourly data came back for this place.</p>;
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => scrollByColumns(-6)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-rule text-ink transition-colors hover:border-rule-strong hover:bg-sheet active:bg-rule/60"
          aria-label="Earlier hours"
        >
          <ArrowDownIcon size={18} className="rotate-90" />
        </button>
        <button
          type="button"
          onClick={() => scrollByColumns(6)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-rule text-ink transition-colors hover:border-rule-strong hover:bg-sheet active:bg-rule/60"
          aria-label="Later hours"
        >
          <ArrowDownIcon size={18} className="-rotate-90" />
        </button>
      </div>

      <div
        ref={scrollerRef}
        tabIndex={0}
        role="region"
        aria-label="Hourly forecast timeline. Scroll sideways for later hours."
        className="clean-scroll -mx-4 snap-x snap-mandatory overflow-x-auto px-4 pb-3 [mask-image:linear-gradient(90deg,transparent,black_16px,black_calc(100%-32px),transparent)] lg:mx-0 lg:px-0"
      >
        <div className="relative" style={{ width }} aria-hidden="true">
          {/* Column backdrops: the current hour is marked, the rest highlight on hover. */}
          <div className="absolute inset-0 flex">
            {hourly.map((entry) => (
              <div
                key={entry.time}
                className={cn(
                  "h-full snap-start transition-colors hover:bg-sheet",
                  entry.isCurrentHour && "bg-sheet",
                )}
                style={{ width: COL }}
              />
            ))}
          </div>

          <div className="pointer-events-none relative flex">
            {hourly.map((entry) => (
              <div
                key={entry.time}
                className="flex flex-col items-center gap-1 pt-3"
                style={{ width: COL }}
              >
                <span
                  className={cn(
                    "tabular text-[0.8125rem]",
                    entry.isCurrentHour ? "font-semibold text-signal" : "text-ink-soft",
                  )}
                >
                  {entry.isCurrentHour ? "Now" : formatHourLabel(entry.time, timezone)}
                </span>
                <SkyIllustration
                  theme={entry.theme}
                  conditionCode={entry.conditionCode}
                  isDay={isDaytimeHour(entry.time, daily)}
                  className="h-8 w-10"
                />
              </div>
            ))}
          </div>

          <svg
            width={width}
            height={LINE_H}
            viewBox={`0 0 ${width} ${LINE_H}`}
            className="pointer-events-none relative block overflow-visible"
          >
            <motion.path
              key={lineKey}
              d={path}
              fill="none"
              stroke="var(--ink)"
              strokeWidth={1.5}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.4, ease: EASE }}
            />
            {points.map(([x, y], index) => {
              const entry = hourly[index];
              return (
                <motion.g
                  key={`${lineKey}-${entry.time}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 + (index / points.length) * 1.1, duration: 0.3 }}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={entry.isCurrentHour ? 4.5 : 3}
                    fill={entry.isCurrentHour ? "var(--signal)" : "var(--paper)"}
                    stroke={entry.isCurrentHour ? "var(--signal)" : "var(--ink)"}
                    strokeWidth={1.5}
                  />
                  <text
                    x={x}
                    y={y - 11}
                    textAnchor="middle"
                    fontSize="13"
                    fill="var(--ink)"
                    className="tabular"
                    style={{ fontWeight: entry.isCurrentHour ? 600 : 400 }}
                  >
                    {Math.round(temps[index])}°
                  </text>
                </motion.g>
              );
            })}
          </svg>

          <div className="pointer-events-none relative flex items-end" style={{ height: RAIN_H }}>
            {hourly.map((entry, index) => {
              const chance = Math.max(0, Math.min(100, entry.precipitationProbability));
              return (
                <div
                  key={entry.time}
                  className="flex h-full flex-col items-center justify-end"
                  style={{ width: COL }}
                >
                  <span className="tabular mb-1 text-[0.75rem] text-cold">
                    {chance >= 10 ? `${Math.round(chance)}%` : ""}
                  </span>
                  <motion.span
                    key={`${lineKey}-${entry.time}`}
                    className="block w-6 origin-bottom border-t-[1.5px] border-cold bg-cold/20"
                    style={{ height: Math.max(2, (chance / 100) * (RAIN_H - 18)) }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.4 + index * 0.025, duration: 0.5, ease: EASE }}
                  />
                </div>
              );
            })}
          </div>

          <div className="pointer-events-none relative flex border-t border-rule pt-2">
            {hourly.map((entry) => (
              <span
                key={entry.time}
                className="tabular text-center text-[0.75rem] text-ink-soft"
                style={{ width: COL }}
              >
                {Math.round(entry.windSpeed)} km/h
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-ink-soft">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-px w-5 bg-ink" aria-hidden="true" />
          Temperature
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-2.5 w-3 border-t-[1.5px] border-cold bg-cold/20" aria-hidden="true" />
          Chance of rain
        </span>
        <span>Bottom row: wind speed</span>
      </div>

      <table className="sr-only">
        <caption>Hourly forecast for the next 24 hours</caption>
        <thead>
          <tr>
            <th scope="col">Time</th>
            <th scope="col">Conditions</th>
            <th scope="col">Temperature</th>
            <th scope="col">Chance of rain</th>
            <th scope="col">Wind</th>
          </tr>
        </thead>
        <tbody>
          {hourly.map((entry, index) => (
            <tr key={entry.time}>
              <th scope="row">
                {entry.isCurrentHour ? "Now" : formatHourLabel(entry.time, timezone)}
              </th>
              <td>{entry.condition}</td>
              <td>
                {Math.round(temps[index])}°{temperatureUnit.toUpperCase()}
              </td>
              <td>{Math.round(entry.precipitationProbability)}%</td>
              <td>{Math.round(entry.windSpeed)} km/h</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Hourly entries carry no is_day flag, so compare against that date's sun times.
function isDaytimeHour(iso: string, daily: DailyForecastEntry[]): boolean {
  const day = daily.find((entry) => iso.startsWith(entry.date));
  const now = minutesOfDay(iso);
  if (!day || now === null) return true;
  const rise = minutesOfDay(day.sunrise);
  const set = minutesOfDay(day.sunset);
  if (rise === null || set === null) return true;
  return now >= rise && now < set;
}
