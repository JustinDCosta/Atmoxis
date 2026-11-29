"use client";

import { Reorder, useDragControls } from "framer-motion";
import type { ReactNode } from "react";

import { ArrowDownIcon, ArrowUpIcon, GripIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import type { DashboardWidgetId } from "@/store/use-weather-preferences";

type SectionFrameProps = {
  id: DashboardWidgetId;
  label: string;
  note?: string;
  isArranging: boolean;
  position: number;
  total: number;
  onMove: (id: DashboardWidgetId, direction: -1 | 1) => void;
  children: ReactNode;
};

const smallControl =
  "inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-rule text-ink transition-colors hover:border-rule-strong hover:bg-sheet active:bg-rule/60 disabled:opacity-35";

/*
  Almanac layout: the section title lives in a left margin on wide screens
  and sits above the content on narrow ones. In arrange mode the margin
  also holds move controls and a drag handle.
*/
export function SectionFrame({
  id,
  label,
  note,
  isArranging,
  position,
  total,
  onMove,
  children,
}: SectionFrameProps) {
  const controls = useDragControls();
  const headingId = `section-${id}-title`;

  return (
    <Reorder.Item
      as="li"
      value={id}
      dragListener={false}
      dragControls={controls}
      className={cn(
        "relative list-none border-t border-rule bg-paper",
        isArranging && "rounded-[var(--radius-sheet)] border border-dashed border-rule-strong",
      )}
      transition={{ type: "spring", stiffness: 420, damping: 40 }}
    >
      <section
        aria-labelledby={headingId}
        className="grid grid-cols-1 gap-x-8 gap-y-5 py-9 lg:grid-cols-12 lg:py-12"
      >
        <div className={cn("lg:col-span-3", isArranging && "px-4 lg:px-5")}>
          <div className="lg:sticky lg:top-6">
            <h2
              id={headingId}
              className="display-type text-2xl leading-tight text-ink lg:text-[1.75rem]"
            >
              {label}
            </h2>
            {note ? (
              <p className="mt-1.5 max-w-[26ch] text-sm text-ink-soft">{note}</p>
            ) : null}

            {isArranging ? (
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  className={smallControl}
                  onClick={() => onMove(id, -1)}
                  disabled={position === 0}
                  aria-label={`Move ${label} up`}
                >
                  <ArrowUpIcon size={18} />
                </button>
                <button
                  type="button"
                  className={smallControl}
                  onClick={() => onMove(id, 1)}
                  disabled={position === total - 1}
                  aria-label={`Move ${label} down`}
                >
                  <ArrowDownIcon size={18} />
                </button>
                <button
                  type="button"
                  className={cn(smallControl, "cursor-grab touch-none active:cursor-grabbing")}
                  onPointerDown={(event) => controls.start(event)}
                  aria-label={`Drag ${label} to reorder. Use the arrow buttons from the keyboard.`}
                  tabIndex={-1}
                >
                  <GripIcon size={18} />
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <div
          className={cn(
            "min-w-0 lg:col-span-9",
            isArranging && "pointer-events-none select-none px-4 pb-1 opacity-60 lg:px-5",
          )}
          inert={isArranging}
        >
          {children}
        </div>
      </section>
    </Reorder.Item>
  );
}
