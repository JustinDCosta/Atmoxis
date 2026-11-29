"use client";

import { useEffect, useSyncExternalStore } from "react";

import { useWeatherPreferences } from "@/store/use-weather-preferences";

const noopSubscribe = () => () => {};

/**
 * False during server render and hydration, true afterwards. Anything that
 * reads persisted preferences should wait for this to avoid mismatches.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export function useMotionEnabled(): boolean {
  const hydrated = useHydrated();
  const preference = useWeatherPreferences((state) => state.motionEnabled);
  const systemReduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );

  if (!hydrated) return false;
  return preference ?? !systemReduced;
}

/** Mirrors the effective motion setting onto <html data-motion> for CSS. */
export function useSyncMotionAttribute(enabled: boolean, hydrated: boolean) {
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.setAttribute("data-motion", enabled ? "on" : "off");
  }, [enabled, hydrated]);
}

export type ThemeMode = "light" | "dark";

const THEME_KEY = "atmoxis-theme";

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function readTheme(): ThemeMode {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribeTheme, readTheme, () => "light");
}

export function setThemeMode(mode: ThemeMode) {
  document.documentElement.setAttribute("data-theme", mode);
  try {
    window.localStorage.setItem(THEME_KEY, mode);
  } catch {
    // Storage can be blocked; the theme still applies for this visit.
  }
}
