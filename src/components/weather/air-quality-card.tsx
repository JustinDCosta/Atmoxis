"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";

import { aqiBandLabel, type AirQualityBand, type AirQualitySnapshot } from "@/lib/weather";
import { useMotionEnabled } from "@/lib/client-preferences";

type AirQualityCardProps = {
  airQuality?: AirQualitySnapshot;
};

const SCALE_MAX = 300;
const R = 84;
const CX = 100;
const CY = 100;
const TICKS = [0, 50, 100, 150, 200, 300];

// Paraphrased from the US EPA AQI guidance for each band.
const ADVICE: Record<AirQualityBand, string> = {
  good: "Air quality is fine for everyone. A good time to be outside.",
  moderate:
    "Fine for most people. Those unusually sensitive to pollution may want to ease off long outdoor effort.",
  "unhealthy-sensitive":
    "People with heart or lung conditions, older adults and children should cut back on long or heavy outdoor effort.",
  unhealthy:
    "Everyone may start to feel effects. Keep outdoor effort short, and sensitive groups should stay in where they can.",
  "very-unhealthy": "Health alert. Everyone should avoid long or heavy effort outdoors.",
  hazardous: "Emergency conditions. Stay indoors and keep windows closed.",
};

function polar(value: number, radius: number): [number, number] {
  const angle = Math.PI * (1 - Math.min(value, SCALE_MAX) / SCALE_MAX);
  return [CX + radius * Math.cos(angle), CY - radius * Math.sin(angle)];
}

const ARC = `M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY}`;

function Gauge({ value }: { value: number }) {
  const motionEnabled = useMotionEnabled();
  const progress = useMotionValue(0);
  const target = Math.min(value, SCALE_MAX) / SCALE_MAX;
  const needleRotate = useTransform(progress, (p) => -90 + p * 180);
  // Colour moves from cold to signal as the air gets worse.
  const warm = Math.round(Math.min(1, value / 200) * 100);

  useEffect(() => {
    if (!motionEnabled) {
      progress.set(target);
      return;
    }
    const controls = animate(progress, target, { duration: 1.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [motionEnabled, progress, target]);

  return (
    <svg viewBox="0 0 200 118" className="w-full max-w-[280px] overflow-visible" aria-hidden="true">
      <path d={ARC} fill="none" stroke="var(--rule)" strokeWidth={10} />
      <motion.path
        d={ARC}
        fill="none"
        stroke={`color-mix(in srgb, var(--signal) ${warm}%, var(--cold))`}
        strokeWidth={10}
        style={{ pathLength: progress }}
      />
      {TICKS.map((tick) => {
        const [x1, y1] = polar(tick, R + 8);
        const [x2, y2] = polar(tick, R + 13);
        const [tx, ty] = polar(tick, R + 22);
        return (
          <g key={tick}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--rule-strong)" strokeWidth={1} />
            <text
              x={tx}
              y={ty + 3}
              textAnchor="middle"
              fontSize="8"
              fill="var(--ink-soft)"
              className="tabular"
            >
              {tick}
            </text>
          </g>
        );
      })}
      <motion.g style={{ rotate: needleRotate, originX: 0.5, originY: 1 }}>
        <line x1={CX} y1={CY} x2={CX} y2={CY - R + 14} stroke="var(--ink)" strokeWidth={2} />
      </motion.g>
      <circle cx={CX} cy={CY} r={5} fill="var(--ink)" />
    </svg>
  );
}

export function AirQualityCard({ airQuality }: AirQualityCardProps) {
  if (!airQuality) {
    return (
      <div className="max-w-xl">
        <p className="display-type text-2xl text-ink">No air quality reading right now</p>
        <p className="mt-2 text-ink-soft">
          The air quality feed did not answer for this place. The rest of the forecast is
          unaffected, and it will be tried again on the next update.
        </p>
      </div>
    );
  }

  const pollutants = [
    { label: "PM2.5", name: "Fine particles", value: airQuality.pm2_5 },
    { label: "PM10", name: "Coarse particles", value: airQuality.pm10 },
    { label: "O₃", name: "Ozone", value: airQuality.ozone },
    { label: "NO₂", name: "Nitrogen dioxide", value: airQuality.nitrogenDioxide },
    { label: "SO₂", name: "Sulphur dioxide", value: airQuality.sulphurDioxide },
    { label: "CO", name: "Carbon monoxide", value: airQuality.carbonMonoxide },
  ];

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)] md:gap-10">
      <div>
        <Gauge value={airQuality.usAqi} />
        <p className="mt-3 flex items-baseline gap-3">
          <span className="display-type tabular text-5xl leading-none text-ink">
            {Math.round(airQuality.usAqi)}
          </span>
          <span className="text-lg text-ink">{aqiBandLabel(airQuality.band)}</span>
        </p>
        <p className="mt-2 max-w-[36ch] text-sm text-ink-soft">{ADVICE[airQuality.band]}</p>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 self-start sm:grid-cols-3">
        {pollutants.map((item) => (
          <div key={item.label} className="border-t border-rule py-3">
            <dt className="text-[0.8125rem] text-ink-soft">
              <abbr title={item.name} className="no-underline">
                {item.label}
              </abbr>
            </dt>
            <dd className="tabular mt-0.5 text-ink">
              <span className="display-type text-xl">{item.value.toFixed(1)}</span>{" "}
              <span className="text-[0.8125rem] text-ink-soft">µg/m³</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
