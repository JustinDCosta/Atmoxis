"use client";

import { motion } from "framer-motion";

import type { TemperatureUnit } from "@/lib/weather";
import { cn } from "@/lib/utils";

type TemperatureToggleProps = {
  unit: TemperatureUnit;
  onChange: (unit: TemperatureUnit) => void;
};

const UNITS: { value: TemperatureUnit; label: string; name: string }[] = [
  { value: "c", label: "°C", name: "Celsius" },
  { value: "f", label: "°F", name: "Fahrenheit" },
];

export function TemperatureToggle({ unit, onChange }: TemperatureToggleProps) {
  return (
    <div
      className="relative inline-flex h-11 items-stretch rounded-[var(--radius-control)] border border-rule p-1"
      role="group"
      aria-label="Temperature unit"
    >
      {UNITS.map((option) => {
        const active = option.value === unit;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            aria-label={option.name}
            className={cn(
              "relative min-w-10 px-2 text-sm font-medium transition-colors",
              active ? "text-paper" : "text-ink-soft hover:text-ink",
            )}
          >
            {active ? (
              <motion.span
                layoutId="unit-thumb"
                className="absolute inset-0 rounded-[4px] bg-ink"
                transition={{ type: "spring", stiffness: 520, damping: 38 }}
              />
            ) : null}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
