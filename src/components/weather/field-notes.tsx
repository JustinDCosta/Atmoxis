"use client";

import { motion } from "framer-motion";

import {
  buildDaylightSummary,
  buildFeelsLikeSummary,
  buildRainSummary,
  buildWindSummary,
  type WeatherReport,
} from "@/lib/weather";

const EASE = [0.22, 1, 0.36, 1] as const;

export function FieldNotes({ report }: { report: WeatherReport }) {
  const notes = [
    { topic: "Feel", text: buildFeelsLikeSummary(report) },
    { topic: "Wind", text: buildWindSummary(report) },
    { topic: "Rain", text: buildRainSummary(report) },
    { topic: "Daylight", text: buildDaylightSummary(report) },
  ];

  return (
    <dl className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
      {notes.map((note, index) => (
        <motion.div
          key={note.topic}
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, delay: index * 0.07, ease: EASE }}
          className="border-t border-rule py-4"
        >
          <dt className="text-[0.8125rem] text-ink-soft">{note.topic}</dt>
          <dd className="display-type mt-1 text-xl leading-snug text-ink">{note.text}</dd>
        </motion.div>
      ))}
    </dl>
  );
}
