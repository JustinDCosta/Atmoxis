"use client";

import type { ComponentProps } from "react";

import { MotionToggle } from "@/components/ui/motion-toggle";
import { TemperatureToggle } from "@/components/ui/temperature-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SearchInput } from "@/components/weather/search-input";
import type { TemperatureUnit } from "@/lib/weather";

type SiteHeaderProps = {
  search: ComponentProps<typeof SearchInput>;
  unit: TemperatureUnit;
  onUnitChange: (unit: TemperatureUnit) => void;
  motionEnabled: boolean;
  onMotionChange: (enabled: boolean) => void;
  statusText: string;
};

export function SiteHeader({
  search,
  unit,
  onUnitChange,
  motionEnabled,
  onMotionChange,
  statusText,
}: SiteHeaderProps) {
  return (
    <header className="relative z-20 border-b border-rule">
      <div className="mx-auto grid w-full max-w-[1180px] grid-cols-[1fr_auto] items-end gap-x-4 gap-y-4 px-4 pb-5 pt-4 md:px-8 lg:grid-cols-12 lg:gap-x-8 lg:pt-6">
        <div className="self-center lg:col-span-3 lg:self-end lg:pb-2">
          <a
            href="#now"
            className="display-type inline-flex min-h-11 items-center text-[1.75rem] italic leading-none text-ink"
          >
            Atmoxis
          </a>
        </div>

        <div className="flex items-center justify-end gap-2 lg:order-last lg:col-span-3">
          <TemperatureToggle unit={unit} onChange={onUnitChange} />
          <ThemeToggle />
          <MotionToggle enabled={motionEnabled} onChange={onMotionChange} />
        </div>

        <div className="col-span-2 min-w-0 lg:col-span-6">
          <SearchInput {...search} />
          <p className="mt-2 min-h-5 text-[0.8125rem] text-ink-soft" aria-live="polite">
            {statusText}
          </p>
        </div>
      </div>
    </header>
  );
}
