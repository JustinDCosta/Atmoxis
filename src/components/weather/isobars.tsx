"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

import { smoothClosedPath } from "@/lib/time";

type IsobarsProps = {
  pressure: number;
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
  Pressure-chart contours: the identity motif from DESIGN.md. Only the
  innermost ring is labelled, with the real current pressure.
*/
export function Isobars({ pressure, className }: IsobarsProps) {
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
        <motion.text
          x={CENTER[0] - 54}
          y={CENTER[1] + 4}
          textAnchor="end"
          fill="var(--cold)"
          fontSize="11"
          className="tabular"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.6 }}
        >
          {Math.round(pressure)}
        </motion.text>
      </g>
    </svg>
  );
}
