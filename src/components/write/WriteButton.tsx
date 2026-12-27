"use client";

import { openWritePanel } from "./WriteToMe";

/** „Napiš mi" in a footer: the only way in on a phone, where the side tab would cover the text. */
export default function WriteButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={openWritePanel}>
      Napiš mi
    </button>
  );
}
