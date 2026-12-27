"use client";

import { useEffect, useRef } from "react";
import s from "./guide.module.css";

/** A sheet from the right edge: „Moje kázání", and the tools on a phone. */
export default function SideSheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => before?.focus();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <div className={s.shade} onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label={title} className={s.drawer}>
        <button ref={closeRef} type="button" className={s.close} onClick={onClose}>
          Zavřít
        </button>
        <h2>{title}</h2>
        {children}
      </aside>
    </>
  );
}
