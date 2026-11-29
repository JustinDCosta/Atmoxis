"use client";

import { motion } from "framer-motion";

import { DropIcon } from "@/components/ui/icons";
import { SkyIllustration } from "@/components/weather/sky-illustration";
import {
  formatMonthDay,
  formatPrecipitation,
  formatWeekday,
  getWeatherCodeDescriptor,
  type DailyForecastEntry,
  type TemperatureUnit,
  toTemperatureUnit,
} from "@/lib/weather";

type DailyForecastProps = {
  daily: DailyForecastEntry[];
  timezone: string;
  temperatureUnit: TemperatureUnit;
};

const EASE = [0.22, 1, 0.36, 1] as const;

/*
  Range table. Every bar sits on the same scale (the week's coldest low to
  warmest high), so a warm day and a cold day look different at a glance.
  The bar colour runs cold to signal across that scale.
*/
export function DailyForecast({ daily, timezone, temperatureUnit }: DailyForecastProps) {
  if (daily.length === 0) {
    return <p className="text-ink-soft">No daily forecast came back for this place.</p>;
  }

  const weekMin = Math.min(...daily.map((day) => day.low));
  const weekMax = Math.max(...daily.map((day) => day.high));
  const span = Math.max(1, weekMax - weekMin);
  const fmt = (celsius: number) => `${Math.round(toTemperatureUnit(celsius, temperatureUnit))}°`;

  return (
    <div>
      <div className="hidden grid-cols-[7rem_minmax(0,1fr)_4.5rem_3rem_minmax(8rem,1.4fr)_3rem] items-end gap-4 border-b border-rule pb-2 text-[0.8125rem] text-ink-soft md:grid">
        <span>Day</span>
        <span>Conditions</span>
        <span className="text-right">Rain</span>
        <span className="text-right">Low</span>
        <span aria-hidden="true" />
        <span>High</span>
      </div>

      <ol>
        {daily.map((day, index) => {
          const left = ((day.low - weekMin) / span) * 100;
          const width = Math.max(4, ((day.high - day.low) / span) * 100);
          const label = index === 0 ? "Today" : formatWeekday(day.date, timezone);
          const short = getWeatherCodeDescriptor(day.conditionCode).shortLabel;

          return (
            <motion.li
              key={day.date}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: index * 0.05, ease: EASE }}
              className="grid grid-cols-[4.5rem_2.5rem_minmax(0,1fr)_2.5rem] items-center gap-x-3 gap-y-2 border-b border-rule py-3.5 md:grid-cols-[7rem_minmax(0,1fr)_4.5rem_3rem_minmax(8rem,1.4fr)_3rem] md:gap-4"
            >
              <div className="min-w-0">
                <p className={index === 0 ? "font-semibold text-ink" : "text-ink"}>{label}</p>
                <p className="tabular text-[0.8125rem] text-ink-soft">
                  {formatMonthDay(day.date, timezone)}
                </p>
              </div>

              <div className="flex min-w-0 items-center gap-3 max-md:contents">
                <SkyIllustration
                  theme={day.theme}
                  conditionCode={day.conditionCode}
                  className="h-8 w-10 shrink-0"
                />
                <span className="truncate text-ink" title={day.condition}>
                  {short}
                </span>
              </div>

              <p className="tabular flex items-center justify-end gap-1 text-[0.875rem] text-cold max-md:col-start-4 max-md:row-start-1">
                <DropIcon size={14} />
                {Math.round(day.precipitationChance)}%
                <span className="sr-only">
                  chance of rain, {formatPrecipitation(day.precipitationTotal)} expected
                </span>
              </p>

              <p className="tabular text-right text-ink-soft max-md:col-span-1 max-md:col-start-1 max-md:row-start-2 max-md:text-left">
                <span className="sr-only">Low </span>
                {fmt(day.low)}
              </p>

              <div
                className="relative h-1.5 bg-rule max-md:col-span-2 max-md:col-start-2 max-md:row-start-2"
                aria-hidden="true"
              >
                <motion.span
                  className="absolute inset-y-0 block origin-center rounded-full"
                  style={{
                    left: `${left}%`,
                    width: `${width}%`,
                    backgroundImage: "linear-gradient(90deg, var(--cold), var(--signal))",
                    backgroundSize: `${(100 / width) * 100}% 100%`,
                    backgroundPosition: `${width >= 100 ? 0 : (left / (100 - width)) * 100}% 0`,
                  }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.7, delay: 0.15 + index * 0.05, ease: EASE }}
                />
              </div>

              <p className="tabular font-medium text-ink max-md:col-start-4 max-md:row-start-2 max-md:text-right">
                <span className="sr-only">High </span>
                {fmt(day.high)}
              </p>
            </motion.li>
          );
        })}
      </ol>

      <p className="mt-3 text-[0.8125rem] text-ink-soft">
        Week range {fmt(weekMin)} to {fmt(weekMax)}. Rain shows the highest chance in each day.
      </p>
    </div>
  );
}
