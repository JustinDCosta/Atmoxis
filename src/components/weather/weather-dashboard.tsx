"use client";

import { MotionConfig, Reorder } from "framer-motion";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  fetchApproximateLocation,
  fetchWeatherReport,
  formatShortTime,
  reverseGeocodeLocation,
  searchLocations,
} from "@/lib/weather";
import type { GeocodedLocation, WeatherReport } from "@/lib/weather";
import {
  useHydrated,
  useMotionEnabled,
  useSyncMotionAttribute,
} from "@/lib/client-preferences";

import { AlertIcon, CloseIcon, RefreshIcon } from "@/components/ui/icons";
import { AirQualityCard } from "@/components/weather/air-quality-card";
import { CurrentConditions } from "@/components/weather/current-conditions";
import { DailyForecast } from "@/components/weather/daily-forecast";
import { DashboardSkeleton } from "@/components/weather/dashboard-skeleton";
import { FieldNotes } from "@/components/weather/field-notes";
import { SavedPlaces } from "@/components/weather/saved-places";
import { HourlyForecast } from "@/components/weather/hourly-forecast";
import { ReadingsStrip } from "@/components/weather/readings-strip";
import { SectionFrame } from "@/components/weather/section-frame";
import { SiteHeader } from "@/components/weather/site-header";
import {
  type DashboardWidgetId,
  useWeatherPreferences,
} from "@/store/use-weather-preferences";

type GeolocationState = "idle" | "active" | "granted" | "denied" | "unavailable";

const FALLBACK_LOCATION: GeocodedLocation = {
  id: "fallback-le-kremlin-bicetre",
  name: "Le Kremlin-Bicetre",
  region: "Ile-de-France",
  country: "France",
  latitude: 48.8138,
  longitude: 2.3628,
  timezone: "Europe/Paris",
};

const ALL_WIDGETS: DashboardWidgetId[] = [
  "hourly",
  "daily",
  "insights",
  "air-quality",
  "saved",
];

const SECTION_COPY: Record<DashboardWidgetId, { label: string; note: string }> = {
  hourly: { label: "Next 24 hours", note: "Temperature line with the chance of rain under it." },
  daily: { label: "The week", note: "Each bar spans the low to the high, on one shared scale." },
  insights: { label: "Notes", note: "What the numbers mean for going out." },
  "air-quality": { label: "Air", note: "US AQI, from the nearest model grid point." },
  saved: { label: "Saved places", note: "Switch between the places you check most." },
};

function formatLocation(location: GeocodedLocation): string {
  const region = location.region ? `${location.region}, ` : "";
  return `${location.name}, ${region}${location.country}`;
}

function buildSearchAttempts(query: string): string[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const commaChunks = trimmed
    .split(",")
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 0);

  const candidates = [trimmed];

  if (commaChunks.length >= 1) {
    candidates.push(commaChunks[0]);
  }

  if (commaChunks.length >= 2) {
    candidates.push(`${commaChunks[0]}, ${commaChunks[1]}`);
  }

  return Array.from(new Set(candidates.filter((entry) => entry.length >= 2)));
}

export function WeatherDashboard() {
  const {
    activeLocation,
    recentLocations,
    savedLocations,
    temperatureUnit,
    widgetOrder,
    setActiveLocation,
    addRecentLocation,
    toggleSavedLocation,
    setTemperatureUnit,
    setWidgetOrder,
    setMotionEnabled,
  } = useWeatherPreferences();

  const hydrated = useHydrated();
  const motionEnabled = useMotionEnabled();
  useSyncMotionAttribute(motionEnabled, hydrated);

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<GeocodedLocation[]>([]);
  const [suggestionsFor, setSuggestionsFor] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<WeatherReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [geoState, setGeoState] = useState<GeolocationState>("idle");
  const [locationHint, setLocationHint] = useState<string>(
    "Looking for your location.",
  );
  const [emptySuggestionLabel, setEmptySuggestionLabel] = useState<string>();
  const [isArranging, setIsArranging] = useState(false);
  const [failedLocation, setFailedLocation] = useState<GeocodedLocation | null>(null);

  const requestRef = useRef<AbortController | null>(null);
  const lastRequestedRef = useRef<GeocodedLocation | null>(null);
  const hasBooted = useRef(false);
  const suppressQuerySearchRef = useRef(false);

  const isSaved = useMemo(() => {
    if (!report) return false;

    return savedLocations.some(
      (location) =>
        Math.abs(location.latitude - report.location.latitude) < 0.0001 &&
        Math.abs(location.longitude - report.location.longitude) < 0.0001,
    );
  }, [report, savedLocations]);

  const loadLocation = useCallback(
    async (location: GeocodedLocation) => {
      requestRef.current?.abort();

      const controller = new AbortController();
      requestRef.current = controller;
      lastRequestedRef.current = location;
      setIsLoading(true);
      setError(null);

      try {
        const nextReport = await fetchWeatherReport({
          location,
          signal: controller.signal,
        });

        setReport(nextReport);
        setFailedLocation(null);
        setActiveLocation(nextReport.location);
        addRecentLocation(nextReport.location);
      } catch (caught) {
        if (controller.signal.aborted) return;

        setFailedLocation(location);
        // Network failures surface as a bare TypeError; say what it means instead.
        const offline = caught instanceof TypeError;
        setError(
          offline
            ? "Could not reach the weather service. Check your connection and try again."
            : `The weather service did not return a forecast for ${location.name}. Try again in a moment.`,
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [addRecentLocation, setActiveLocation],
  );

  const resolveFallbackLocation = useCallback(async () => {
    const approximateLocation = await fetchApproximateLocation();
    return approximateLocation ?? FALLBACK_LOCATION;
  }, []);

  const requestCurrentLocation = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoState("unavailable");
      setLocationHint("Device location is unavailable, so this is an approximate location.");
      const fallback = await resolveFallbackLocation();
      setQuery(formatLocation(fallback));
      await loadLocation(fallback);
      return;
    }

    setGeoState("active");
    setLocationHint("Asking your browser for your location.");

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        setGeoState("granted");
        setLocationHint("Using your current location.");

        try {
          const reverse = await reverseGeocodeLocation(
            coords.latitude,
            coords.longitude,
          );

          const nextLocation =
            reverse ?? {
              id: "current-device-location",
              name: "Current location",
              country: "Your area",
              latitude: coords.latitude,
              longitude: coords.longitude,
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            };

          setQuery(formatLocation(nextLocation));
          await loadLocation(nextLocation);
        } catch {
          const fallback = await resolveFallbackLocation();
          setQuery(formatLocation(fallback));
          await loadLocation(fallback);
        }
      },
      async () => {
        setGeoState("denied");
        setLocationHint(
          "Location access is off, so this is an approximate location. Search for a city to change it.",
        );
        const fallback = await resolveFallbackLocation();
        setQuery(formatLocation(fallback));
        await loadLocation(fallback);
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 300000,
      },
    );
  }, [loadLocation, resolveFallbackLocation]);

  useEffect(() => {
    if (hasBooted.current) return;
    hasBooted.current = true;

    // Read the store directly: during hydration the hook still returns the
    // initial state, which would hide the saved place.
    const savedLocation = useWeatherPreferences.getState().activeLocation;

    if (savedLocation) {
      setLocationHint("Showing the last place you looked at.");
      void loadLocation(savedLocation);
      setQuery(formatLocation(savedLocation));
      return;
    }

    void requestCurrentLocation();
  }, [loadLocation, requestCurrentLocation]);

  useEffect(() => {
    if (suppressQuerySearchRef.current) {
      suppressQuerySearchRef.current = false;
      return;
    }

    const normalizedQuery = query.trim();

    if (
      normalizedQuery.includes(",") &&
      normalizedQuery.split(",").filter((segment) => segment.trim().length > 0).length >= 2
    ) {
      setSuggestions([]);
      setEmptySuggestionLabel(undefined);
      return;
    }

    if (normalizedQuery.length < 2) {
      setSuggestions([]);
      setEmptySuggestionLabel(undefined);
      return;
    }

    const controller = new AbortController();
    const debounce = setTimeout(async () => {
      setIsSearching(true);

      try {
        const results = await searchLocations(normalizedQuery, {
          signal: controller.signal,
          count: 8,
        });

        setSuggestions(results);
        setSuggestionsFor(normalizedQuery);
        setEmptySuggestionLabel(
          results.length === 0
            ? "No instant match. Press Search for a wider lookup."
            : undefined,
        );
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setEmptySuggestionLabel("Place search is not responding right now.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 260);

    return () => {
      controller.abort();
      clearTimeout(debounce);
    };
  }, [query]);

  const selectLocation = useCallback(
    async (location: GeocodedLocation) => {
      suppressQuerySearchRef.current = true;
      setQuery(formatLocation(location));
      setSuggestions([]);
      setLocationHint(`Showing ${location.name}.`);
      await loadLocation(location);
    },
    [loadLocation],
  );

  const submitSearch = useCallback(async () => {
    const normalized = query.trim();

    if (normalized.length < 2) {
      setError("Type at least two letters of a city name.");
      return;
    }

    // Suggestions may still belong to an earlier query if Enter beats the
    // debounce; only trust them when they were fetched for this exact text.
    const freshSuggestions = suggestionsFor === normalized ? suggestions : [];
    let candidate: GeocodedLocation | undefined = freshSuggestions[0];

    const exactCandidate = freshSuggestions.find(
      (location) => formatLocation(location).toLowerCase() === normalized.toLowerCase(),
    );

    if (exactCandidate) {
      candidate = exactCandidate;
    }

    if (!candidate) {
      setIsSearching(true);
      try {
        const attempts = buildSearchAttempts(normalized);

        for (const attempt of attempts) {
          const fallbackResults = await searchLocations(attempt, { count: 6 });
          if (fallbackResults.length > 0) {
            candidate = fallbackResults[0];
            break;
          }
        }
      } catch {
        setError("Place search is not responding right now. Try again in a moment.");
      } finally {
        setIsSearching(false);
      }
    }

    if (!candidate) {
      setEmptySuggestionLabel("No match yet. Try the city name on its own, like Dhaka.");
      setError(`We could not find "${normalized}". Try a nearby city or check the spelling.`);
      return;
    }

    setEmptySuggestionLabel(undefined);
    await selectLocation(candidate);
  }, [query, selectLocation, suggestions, suggestionsFor]);

  const orderedWidgetIds = useMemo(() => {
    const preferred = widgetOrder.filter((id) => ALL_WIDGETS.includes(id));
    const missing = ALL_WIDGETS.filter((id) => !preferred.includes(id));
    return [...preferred, ...missing];
  }, [widgetOrder]);

  const moveWidget = useCallback(
    (id: DashboardWidgetId, direction: -1 | 1) => {
      const index = orderedWidgetIds.indexOf(id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= orderedWidgetIds.length) return;

      const next = [...orderedWidgetIds];
      [next[index], next[target]] = [next[target], next[index]];
      setWidgetOrder(next);
    },
    [orderedWidgetIds, setWidgetOrder],
  );

  const retry = useCallback(() => {
    const target = lastRequestedRef.current ?? activeLocation;
    if (target) {
      void loadLocation(target);
    } else {
      void requestCurrentLocation();
    }
  }, [activeLocation, loadLocation, requestCurrentLocation]);

  const widgetContent = useMemo<Record<DashboardWidgetId, ReactNode>>(() => {
    if (!report) {
      return { hourly: null, daily: null, insights: null, "air-quality": null, saved: null };
    }

    return {
      hourly: (
        <HourlyForecast
          hourly={report.hourly}
          daily={report.daily}
          timezone={report.location.timezone}
          temperatureUnit={temperatureUnit}
        />
      ),
      daily: (
        <DailyForecast
          daily={report.daily}
          timezone={report.location.timezone}
          temperatureUnit={temperatureUnit}
        />
      ),
      insights: <FieldNotes report={report} />,
      "air-quality": <AirQualityCard airQuality={report.airQuality} />,
      saved: (
        <SavedPlaces
          places={savedLocations}
          current={report.location}
          onOpen={(location) => void selectLocation(location)}
          onRemove={toggleSavedLocation}
        />
      ),
    };
  }, [report, savedLocations, selectLocation, temperatureUnit, toggleSavedLocation]);

  const statusText = isLoading && report ? "Updating the forecast…" : locationHint;

  return (
    <MotionConfig reducedMotion={motionEnabled ? "never" : "always"}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
      >
        Skip to forecast
      </a>

      <SiteHeader
        search={{
          value: query,
          onValueChange: (nextValue) => {
            setQuery(nextValue);
            setError(null);
          },
          onSubmit: () => void submitSearch(),
          onUseLocation: () => void requestCurrentLocation(),
          suggestions,
          onSelectSuggestion: (location) => void selectLocation(location),
          recentLocations,
          onSelectRecent: (location) => void selectLocation(location),
          isSearching,
          isLocating: geoState === "active",
          emptySuggestionLabel,
        }}
        unit={temperatureUnit}
        onUnitChange={setTemperatureUnit}
        motionEnabled={motionEnabled}
        onMotionChange={setMotionEnabled}
        statusText={statusText}
      />

      <main id="main" className="mx-auto w-full max-w-[1180px] flex-1 px-4 md:px-8">
        {error && report ? (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-[var(--radius-control)] border border-signal/50 bg-signal/8 px-4 py-3 text-sm text-ink"
          >
            <AlertIcon size={18} className="mt-0.5 shrink-0 text-signal" />
            <p className="flex-1">{error}</p>
            {failedLocation ? (
              <button
                type="button"
                onClick={retry}
                className="-my-2.5 inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 font-medium text-ink hover:bg-sheet"
              >
                <RefreshIcon size={16} />
                Try again
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setError(null)}
              className="-my-2.5 -mr-2 inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] text-ink-soft hover:bg-sheet hover:text-ink"
              aria-label="Dismiss message"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        ) : null}

        {error && !report ? (
          <section
            role="alert"
            className="mx-auto my-20 max-w-xl text-center"
            aria-labelledby="load-error-title"
          >
            <AlertIcon size={28} className="mx-auto text-signal" />
            <h1 id="load-error-title" className="display-type mt-4 text-3xl text-ink">
              The forecast did not load
            </h1>
            <p className="mt-3 text-ink-soft">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] bg-ink px-5 text-sm font-medium text-paper hover:opacity-85"
            >
              <RefreshIcon size={18} />
              Try again
            </button>
          </section>
        ) : null}

        {!report && !error ? <DashboardSkeleton /> : null}

        {report ? (
          <>
            <section id="now" aria-label="Current conditions" className="scroll-mt-6 pb-10 pt-8 lg:pt-12">
              <CurrentConditions
                report={report}
                unit={temperatureUnit}
                isSaved={isSaved}
                onToggleSave={() => toggleSavedLocation(report.location)}
              />
              <div className="mt-10">
                <ReadingsStrip current={report.current} unit={temperatureUnit} />
              </div>
            </section>

            <div className="flex items-center justify-between gap-4 pb-1">
              <p className="text-sm text-ink-soft">
                {isArranging
                  ? "Move sections with the arrows, or drag the handle."
                  : "Sections below can be put in the order you prefer."}
              </p>
              <button
                type="button"
                onClick={() => setIsArranging((value) => !value)}
                aria-pressed={isArranging}
                className="inline-flex h-11 shrink-0 items-center rounded-[var(--radius-control)] border border-rule px-4 text-sm font-medium text-ink transition-colors hover:border-rule-strong hover:bg-sheet active:bg-rule/60"
              >
                {isArranging ? "Done" : "Arrange sections"}
              </button>
            </div>

            <Reorder.Group
              as="ol"
              axis="y"
              values={orderedWidgetIds}
              onReorder={setWidgetOrder}
              className={isArranging ? "mt-4 space-y-3" : ""}
            >
              {orderedWidgetIds.map((id, index) => (
                <SectionFrame
                  key={id}
                  id={id}
                  label={SECTION_COPY[id].label}
                  note={SECTION_COPY[id].note}
                  isArranging={isArranging}
                  position={index}
                  total={orderedWidgetIds.length}
                  onMove={moveWidget}
                >
                  {widgetContent[id]}
                </SectionFrame>
              ))}
            </Reorder.Group>
          </>
        ) : null}
      </main>

      <footer className="mt-10 border-t border-rule">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-2 px-4 py-6 text-[0.8125rem] text-ink-soft md:flex-row md:items-center md:justify-between md:px-8">
          <p>
            Forecast, geocoding and air quality data from{" "}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
            >
              Open-Meteo
            </a>
            .
          </p>
          {report ? (
            <p className="tabular">
              Updated {formatShortTime(report.updatedAt, report.location.timezone)} local
              time
            </p>
          ) : null}
        </div>
      </footer>
    </MotionConfig>
  );
}
