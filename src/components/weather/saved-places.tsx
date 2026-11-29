"use client";

import { AnimatePresence, motion } from "framer-motion";

import { BookmarkIcon, CloseIcon } from "@/components/ui/icons";
import type { GeocodedLocation } from "@/lib/weather";
import { cn } from "@/lib/utils";

type SavedPlacesProps = {
  places: GeocodedLocation[];
  current: GeocodedLocation;
  onOpen: (location: GeocodedLocation) => void;
  onRemove: (location: GeocodedLocation) => void;
};

function isSame(a: GeocodedLocation, b: GeocodedLocation) {
  return Math.abs(a.latitude - b.latitude) < 0.0001 && Math.abs(a.longitude - b.longitude) < 0.0001;
}

export function SavedPlaces({ places, current, onOpen, onRemove }: SavedPlacesProps) {
  if (places.length === 0) {
    return (
      <div className="flex max-w-xl items-start gap-3 text-ink-soft">
        <BookmarkIcon size={20} className="mt-0.5 shrink-0" />
        <p>
          Nothing saved yet. Use <span className="text-ink">Save place</span> next to a place
          name and it will appear here for one-tap switching. Up to eight places are kept on
          this device.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
      <AnimatePresence initial={false}>
        {places.map((place) => {
          const active = isSame(place, current);
          const region = [place.region, place.country].filter(Boolean).join(", ");
          return (
            <motion.li
              key={place.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-rule"
            >
              <div className="flex items-center gap-2 py-1.5">
                <button
                  type="button"
                  onClick={() => onOpen(place)}
                  aria-current={active ? "true" : undefined}
                  className="group flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-[var(--radius-control)] px-2 text-left transition-colors hover:bg-sheet active:bg-rule/60"
                >
                  <span
                    className={cn(
                      "h-2 w-2 shrink-0 rounded-full",
                      active ? "bg-signal" : "bg-rule-strong",
                    )}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="display-type block truncate text-lg text-ink">
                      {place.name}
                    </span>
                    <span className="block truncate text-[0.8125rem] text-ink-soft">
                      {active ? "Showing now" : region}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(place)}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-ink-soft transition-colors hover:bg-sheet hover:text-ink active:bg-rule/60"
                  aria-label={`Remove ${place.name} from saved places`}
                >
                  <CloseIcon size={16} />
                </button>
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
