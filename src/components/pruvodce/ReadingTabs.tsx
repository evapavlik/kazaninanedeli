"use client";

import type { SundayReadingInfo } from "@/hooks/useSunday";
import type { ReadingKey } from "@/lib/sunday-storage";
import s from "./guide.module.css";

interface ReadingTabsProps {
  readings: SundayReadingInfo[];
  active: ReadingKey;
  onSelect: (key: ReadingKey) => void;
  /** Marks made in each reading, so it is visible which ones have been gone through. */
  counts: Record<ReadingKey, number>;
}

/** The Sunday's readings. Switching never loses anything: each keeps its own text and marks. */
export default function ReadingTabs({ readings, active, onSelect, counts }: ReadingTabsProps) {
  return readings
    .filter((r) => r.lectionary !== null)
    .map((r) => (
      <button
        key={r.key}
        type="button"
        role="tab"
        aria-selected={r.key === active}
        className={s.tab}
        title={counts[r.key] ? `Počet poznámek: ${counts[r.key]}` : undefined}
        onClick={() => onSelect(r.key)}
      >
        {r.label}
        <b>{r.lectionary?.reference}</b>
      </button>
    ));
}
