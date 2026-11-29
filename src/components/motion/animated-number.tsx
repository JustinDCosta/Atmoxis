"use client";

import { useMotionValueEvent, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

import { useMotionEnabled } from "@/lib/client-preferences";

type AnimatedNumberProps = {
  value: number;
  format?: (value: number) => string;
  className?: string;
};

const defaultFormat = (value: number) => String(Math.round(value));

/**
 * Tweens to a new value when it changes (new place, new unit) so the
 * change is visible. Jumps straight there when motion is off.
 */
export function AnimatedNumber({
  value,
  format = defaultFormat,
  className,
}: AnimatedNumberProps) {
  const motionEnabled = useMotionEnabled();
  const spring = useSpring(value, { stiffness: 90, damping: 18, mass: 0.8 });
  const [display, setDisplay] = useState(value);

  useMotionValueEvent(spring, "change", (latest) => setDisplay(latest));

  useEffect(() => {
    if (motionEnabled) {
      spring.set(value);
    } else {
      spring.jump(value);
    }
  }, [motionEnabled, spring, value]);

  return <span className={className}>{format(display)}</span>;
}
