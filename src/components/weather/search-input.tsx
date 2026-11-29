"use client";

import { AnimatePresence, motion } from "framer-motion";
import { type FocusEvent, type KeyboardEvent, useId, useState } from "react";

import { ClockIcon, LocateIcon, PinIcon, SearchIcon } from "@/components/ui/icons";
import type { GeocodedLocation } from "@/lib/weather";
import { cn } from "@/lib/utils";

type SearchInputProps = {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
  onUseLocation: () => void;
  suggestions: GeocodedLocation[];
  onSelectSuggestion: (location: GeocodedLocation) => void;
  recentLocations: GeocodedLocation[];
  onSelectRecent: (location: GeocodedLocation) => void;
  isSearching: boolean;
  isLocating?: boolean;
  emptySuggestionLabel?: string;
};

function regionLine(location: GeocodedLocation): string {
  return [location.region, location.country].filter(Boolean).join(", ");
}

export function SearchInput({
  value,
  onValueChange,
  onSubmit,
  onUseLocation,
  suggestions,
  onSelectSuggestion,
  recentLocations,
  onSelectRecent,
  isSearching,
  isLocating = false,
  emptySuggestionLabel,
}: SearchInputProps) {
  const baseId = useId();
  const inputId = `${baseId}-input`;
  const listId = `${baseId}-list`;

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const showRecent = value.trim().length < 2 && recentLocations.length > 0;
  const showSuggestions = value.trim().length >= 2;
  const options = showRecent ? recentLocations : showSuggestions ? suggestions : [];
  const mode: "recent" | "suggestions" = showRecent ? "recent" : "suggestions";
  const hasPanel = isOpen && (showRecent || showSuggestions);
  const safeActive = activeIndex < options.length ? activeIndex : -1;

  function choose(location: GeocodedLocation) {
    if (mode === "recent") onSelectRecent(location);
    else onSelectSuggestion(location);
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
      if (options.length) setActiveIndex((safeActive + 1) % options.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      if (options.length)
        setActiveIndex(safeActive <= 0 ? options.length - 1 : safeActive - 1);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (hasPanel && safeActive >= 0) {
        choose(options[safeActive]);
      } else {
        setIsOpen(false);
        onSubmit();
      }
      return;
    }

    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div className="relative w-full min-w-0" onBlur={handleBlur}>
      <label htmlFor={inputId} className="mb-1.5 block text-[0.8125rem] text-ink-soft">
        Find a place
      </label>

      <div className="flex items-stretch gap-2">
        <div
          className={cn(
            "flex h-11 min-w-0 flex-1 items-center gap-2 rounded-[var(--radius-control)] border bg-sheet px-3 transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-signal has-[input:focus-visible]:outline",
            isOpen ? "border-ink" : "border-rule hover:border-rule-strong",
          )}
        >
          <SearchIcon size={18} className="shrink-0 text-ink-soft" />
          <input
            id={inputId}
            value={value}
            onChange={(event) => {
              onValueChange(event.target.value);
              setIsOpen(true);
              setActiveIndex(-1);
            }}
            onFocus={() => {
              setIsOpen(true);
              setActiveIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            placeholder="City name, for example Lisbon"
            autoComplete="off"
            spellCheck={false}
            role="combobox"
            aria-expanded={hasPanel}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              hasPanel && safeActive >= 0 ? `${listId}-${safeActive}` : undefined
            }
            className="field-input h-full min-w-0 flex-1 bg-transparent text-[0.9375rem] text-ink placeholder:text-ink-soft"
          />
          {isSearching ? (
            <span
              className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-[1.5px] border-rule-strong border-t-ink"
              aria-hidden="true"
            />
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => {
            setIsOpen(false);
            onSubmit();
          }}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-ink px-4 text-sm font-medium text-paper transition-opacity hover:opacity-85 active:opacity-70"
        >
          Search
        </button>

        <button
          type="button"
          onClick={onUseLocation}
          disabled={isLocating}
          className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-rule px-3 text-sm font-medium text-ink transition-colors hover:border-rule-strong hover:bg-sheet active:bg-rule/60 disabled:opacity-60"
          aria-label="Use my location"
          title="Use my location"
        >
          <LocateIcon size={18} className={isLocating ? "animate-pulse" : undefined} />
          <span className="hidden md:inline">My location</span>
        </button>
      </div>

      <AnimatePresence>
        {hasPanel ? (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-[var(--radius-sheet)] border border-rule bg-sheet p-1.5 shadow-[var(--popover-shadow)]"
          >
            <p className="px-2.5 pb-1 pt-1.5 text-[0.8125rem] text-ink-soft">
              {mode === "recent" ? "Recent places" : "Matching places"}
            </p>

            {mode === "suggestions" && isSearching && options.length === 0 ? (
              <p className="px-2.5 py-2.5 text-sm text-ink-soft">Looking up places…</p>
            ) : null}

            {mode === "suggestions" &&
            !isSearching &&
            options.length === 0 &&
            emptySuggestionLabel ? (
              <p className="px-2.5 py-2.5 text-sm text-ink-soft">{emptySuggestionLabel}</p>
            ) : null}

            <ul id={listId} role="listbox" aria-label="Places">
              {options.map((location, index) => {
                const active = index === safeActive;
                return (
                  <li
                    key={`${location.id}-${mode}`}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={active}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => choose(location)}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-[var(--radius-control)] px-2.5 py-2 text-left transition-colors",
                      active ? "bg-paper" : "",
                    )}
                  >
                    {mode === "recent" ? (
                      <ClockIcon size={16} className="shrink-0 text-ink-soft" />
                    ) : (
                      <PinIcon size={16} className="shrink-0 text-ink-soft" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.9375rem] text-ink">
                        {location.name}
                      </span>
                      <span className="block truncate text-[0.8125rem] text-ink-soft">
                        {regionLine(location)}
                      </span>
                    </span>
                    {active ? (
                      <span className="hidden text-xs text-ink-soft sm:inline">Enter</span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
