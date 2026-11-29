"use client";

import { AnimatePresence, motion } from "framer-motion";

import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { setThemeMode, useThemeMode } from "@/lib/client-preferences";
import { controlButton } from "@/components/ui/control-styles";

export function ThemeToggle() {
  const mode = useThemeMode();
  const next = mode === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => setThemeMode(next)}
      className={controlButton}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={mode}
          initial={{ rotate: -60, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          exit={{ rotate: 60, opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex"
        >
          {mode === "dark" ? <MoonIcon /> : <SunIcon />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
