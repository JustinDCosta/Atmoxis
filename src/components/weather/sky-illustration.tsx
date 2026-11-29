"use client";

import { useId } from "react";

import type { WeatherTheme } from "@/lib/weather";
import { cn } from "@/lib/utils";

/*
  Ink-line weather drawings. The same artwork serves the hero (animated)
  and the hourly and daily rows (static, small). Looping parts carry the
  `sky-anim` class so the Motion switch can freeze them in place.
*/

type SkyIllustrationProps = {
  theme: WeatherTheme;
  conditionCode: number;
  isDay?: boolean;
  animated?: boolean;
  className?: string;
  title?: string;
};

const CLOUD_PATH =
  "M18 60H102A18 18 0 0 0 104 24A26 26 0 0 0 56 14A20 20 0 0 0 22 30A15 15 0 0 0 18 60Z";

const RAYS = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2;
  return {
    x1: Math.cos(angle) * 34,
    y1: Math.sin(angle) * 34,
    x2: Math.cos(angle) * 44,
    y2: Math.sin(angle) * 44,
  };
});

const DROPS = [
  { x: 64, delay: 0 },
  { x: 80, delay: -0.55 },
  { x: 96, delay: -0.2 },
  { x: 112, delay: -0.9 },
  { x: 128, delay: -0.35 },
  { x: 72, delay: -1.1 },
  { x: 120, delay: -0.7 },
];

const FLAKES = [
  { x: 66, delay: 0 },
  { x: 84, delay: -1.6 },
  { x: 102, delay: -0.8 },
  { x: 118, delay: -2.6 },
  { x: 134, delay: -3.3 },
  { x: 92, delay: -2.1 },
];

const STARS = [
  { x: 40, y: 34, delay: 0 },
  { x: 160, y: 28, delay: -1.2 },
  { x: 150, y: 110, delay: -2.4 },
  { x: 52, y: 118, delay: -0.6 },
];

const strokeProps = {
  vectorEffect: "non-scaling-stroke" as const,
  strokeWidth: 1.5,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
};

function anim(animated: boolean, name: string) {
  return animated ? `sky-anim ${name}` : undefined;
}

function Sun({
  cx,
  cy,
  scale = 1,
  animated,
}: {
  cx: number;
  cy: number;
  scale?: number;
  animated: boolean;
}) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <g className={anim(animated, "sky-rays")}>
        {RAYS.map((ray, index) => (
          <line
            key={index}
            {...ray}
            stroke="var(--signal)"
            {...strokeProps}
          />
        ))}
      </g>
      <circle r="24" fill="var(--signal)" />
    </g>
  );
}

function Moon({
  cx,
  cy,
  scale = 1,
  maskId,
}: {
  cx: number;
  cy: number;
  scale?: number;
  maskId: string;
}) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <mask id={maskId}>
        <rect x="-40" y="-40" width="80" height="80" fill="white" />
        <circle cx="12" cy="-10" r="22" fill="black" />
      </mask>
      <circle
        r="26"
        fill="var(--sheet)"
        stroke="var(--ink)"
        {...strokeProps}
        mask={`url(#${maskId})`}
      />
    </g>
  );
}

function Cloud({
  x,
  y,
  scale = 1,
  tone = "light",
  className,
}: {
  x: number;
  y: number;
  scale?: number;
  tone?: "light" | "heavy" | "back";
  className?: string;
}) {
  const fill =
    tone === "heavy" ? "var(--rule)" : tone === "back" ? "var(--paper)" : "var(--sheet)";

  return (
    <g className={className}>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <path d={CLOUD_PATH} fill={fill} stroke="var(--ink)" {...strokeProps} />
      </g>
    </g>
  );
}

export function SkyIllustration({
  theme,
  conditionCode,
  isDay = true,
  animated = false,
  className,
  title,
}: SkyIllustrationProps) {
  const maskId = `moon-${useId().replace(/:/g, "")}`;
  const isPartly = theme === "clear" ? false : conditionCode === 1 || conditionCode === 2;
  const showsPrecip = theme === "rain" || theme === "storm";

  return (
    <svg
      viewBox="0 0 200 160"
      className={cn("overflow-visible", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {theme === "clear" && isDay ? (
        <Sun cx={100} cy={78} animated={animated} />
      ) : null}

      {theme === "clear" && !isDay ? (
        <>
          <Moon cx={100} cy={78} maskId={maskId} />
          {STARS.map((star) => (
            <path
              key={`${star.x}-${star.y}`}
              d={`M${star.x - 4} ${star.y}h8M${star.x} ${star.y - 4}v8`}
              stroke="var(--ink-soft)"
              {...strokeProps}
              className={anim(animated, "sky-star")}
              style={animated ? { animationDelay: `${star.delay}s` } : undefined}
            />
          ))}
        </>
      ) : null}

      {theme === "cloudy" && isPartly ? (
        <>
          {isDay ? (
            <Sun cx={128} cy={58} scale={0.78} animated={animated} />
          ) : (
            <Moon cx={130} cy={56} scale={0.72} maskId={maskId} />
          )}
          <Cloud x={34} y={58} className={anim(animated, "sky-cloud")} />
        </>
      ) : null}

      {theme === "cloudy" && !isPartly ? (
        <>
          <Cloud
            x={68}
            y={34}
            scale={0.8}
            tone="back"
            className={anim(animated, "sky-cloud-back")}
          />
          <Cloud x={30} y={62} className={anim(animated, "sky-cloud")} />
        </>
      ) : null}

      {showsPrecip ? (
        <g>
          {DROPS.map((drop) => (
            <line
              key={drop.x}
              x1={drop.x}
              y1={112}
              x2={drop.x - 4}
              y2={124}
              stroke="var(--cold)"
              {...strokeProps}
              className={anim(animated, "sky-drop")}
              style={animated ? { animationDelay: `${drop.delay}s` } : undefined}
            />
          ))}
        </g>
      ) : null}

      {theme === "storm" ? (
        <path
          d="M104 96 90 122h12l-8 24 22-32h-12l8-18Z"
          fill="var(--signal)"
          className={animated ? "sky-anim sky-bolt" : undefined}
        />
      ) : null}

      {theme === "rain" || theme === "storm" ? (
        <Cloud
          x={40}
          y={40}
          tone={theme === "storm" ? "heavy" : "light"}
          className={anim(animated, "sky-cloud")}
        />
      ) : null}

      {theme === "snow" ? (
        <>
          {FLAKES.map((flake) => (
            <circle
              key={flake.x}
              cx={flake.x}
              cy={112}
              r={3}
              fill="var(--cold)"
              className={anim(animated, "sky-flake")}
              style={animated ? { animationDelay: `${flake.delay}s` } : undefined}
            />
          ))}
          <Cloud x={40} y={40} className={anim(animated, "sky-cloud")} />
        </>
      ) : null}

      {theme === "mist" ? (
        <>
          <circle
            cx={100}
            cy={62}
            r={26}
            fill="none"
            stroke="var(--ink-soft)"
            {...strokeProps}
          />
          {[86, 102, 118].map((y, index) => (
            <rect
              key={y}
              x={44 + index * 8}
              y={y}
              width={112 - index * 10}
              height={6}
              rx={3}
              fill="var(--rule-strong)"
              className={anim(animated, "sky-band")}
              style={animated ? { animationDelay: `${index * -3}s` } : undefined}
            />
          ))}
        </>
      ) : null}
    </svg>
  );
}
