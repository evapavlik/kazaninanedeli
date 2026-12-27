"use client";

import { useEffect, useRef } from "react";
import { annotationCategories, type CategoryId } from "@/data/annotation-categories";
import s from "./guide.module.css";

const WIDTH = 288;

/** Beneath the marked words when there is room for it, otherwise above them. */
export function pickerPosition(range: Range, asks: boolean): { left: number; top: number } {
  const height = asks ? 168 : 112;
  const rects = range.getClientRects();
  const first = rects[0] ?? range.getBoundingClientRect();
  const last = rects[rects.length - 1] ?? first;
  const below = last.bottom + height + 80 < window.innerHeight;
  return {
    left: Math.max(8, Math.min(first.left, window.innerWidth - WIDTH - 8)),
    top: below ? last.bottom + 8 : Math.max(8, first.top - height - 8),
  };
}

interface NotePickerProps {
  position: { left: number; top: number };
  onSelect: (category: CategoryId) => void;
  /** „Co to znamená?": only answers, marks nothing. */
  onAsk?: () => void;
  onClose: () => void;
}

/** What stopped you here? One click saves the mark, the note can come later. */
export default function NotePicker({ position, onSelect, onAsk, onClose }: NotePickerProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && onClose();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    // The picker is pinned to the window, the text is not.
    window.addEventListener("scroll", onClose, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onClose);
    };
  }, [onClose]);

  return (
    <div ref={ref} role="group" aria-label="Čím tě to zastavilo?" className={s.picker} style={position}>
      {annotationCategories.map((c) => (
        <button key={c.id} type="button" data-cat={c.id} onClick={() => onSelect(c.id)}>
          {c.name}
        </button>
      ))}
      {onAsk && (
        <button type="button" className={s.ask} onClick={onAsk}>
          Co to znamená? <span>jen odpoví</span>
        </button>
      )}
    </div>
  );
}
