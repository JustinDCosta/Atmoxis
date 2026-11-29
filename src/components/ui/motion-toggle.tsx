"use client";

import { PauseIcon, PlayIcon } from "@/components/ui/icons";
import { controlButton } from "@/components/ui/control-styles";

type MotionToggleProps = {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
};

// Pause control for the looping sky and chart animations (R-39).
export function MotionToggle({ enabled, onChange }: MotionToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className={controlButton}
      aria-pressed={!enabled}
      aria-label="Pause animations"
      title={enabled ? "Pause animations" : "Play animations"}
    >
      {enabled ? <PauseIcon /> : <PlayIcon />}
      <span className="hidden lg:inline">Motion</span>
    </button>
  );
}
