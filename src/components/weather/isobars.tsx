"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

import { smoothClosedPath } from "@/lib/time";

type IsobarsProps = {
  className?: string;
};

const RINGS = 6;
const CENTER: [number, number] = [270, 120];

function ringPoints(ring: number): [number, number][] {
  const base = 34 + ring * 30;
  const points: [number, number][] = [];
  for (let step = 0; step < 18; step += 1) {
    const theta = (step / 18) * Math.PI * 2;
    const wobble =
      1 +
      0.1 * Math.sin(3 * theta + ring * 0.9) +
      0.05 * Math.cos(5 * theta - ring * 0.6);
    points.push([
      CENTER[0] + Math.cos(theta) * base * 1.35 * wobble,
      CENTER[1] + Math.sin(theta) * base * wobble,
    ]);
  }
  return points;
}

/*
  Pressure-chart contours: the identity motif from DESIGN.md. The panel
  is labelled with the real current pressure by IsobarLabel.
*/
export function Isobars({ className }: IsobarsProps) {
  const paths = useMemo(
    () => Array.from({ length: RINGS }, (_, ring) => smoothClosedPath(ringPoints(ring))),
    [],
  );

  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <g className="sky-anim isobar-field">
        {paths.map((d, ring) => (
          <motion.path
            key={ring}
            d={d}
            fill="none"
            stroke="var(--cold)"
            strokeOpacity={0.42 - ring * 0.05}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.6, delay: 0.2 + ring * 0.12, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </g>
    </svg>
  );
}

/** Corner label for the contour panel, carrying the real pressure reading. */
export function IsobarLabel({ pressure }: { pressure: number }) {
  return (
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.1, duration: 0.6 }}
      className="tabular absolute left-4 top-3 text-[0.75rem] text-cold"
    >
      {Math.round(pressure)} hPa
    </motion.p>
  );
}
