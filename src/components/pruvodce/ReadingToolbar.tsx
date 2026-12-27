"use client";

import s from "./guide.module.css";

/** Tools worth reaching for while reading, in the order they get used. */
export const READING_TOOLS: { key: string; label: string }[] = [
  { key: "translations", label: "Překlady" },
  { key: "originals", label: "Originál" },
  { key: "bookContext", label: "Kontext" },
  { key: "commentary", label: "Komentář" },
];

interface ReadingToolbarProps {
  /** Without a text on screen (phase one) only the notebook and the sermon make sense. */
  reading: boolean;
  activeTool: string | null;
  noteCount: number;
  onOpenTool: (key: string) => void;
  onOpenTools: () => void;
  onOpenNotebook: () => void;
  onOpenSermon: () => void;
  onFocus: () => void;
}

/** Tools and the notebook wait at the edge; the screen itself belongs to the text. */
export default function ReadingToolbar({
  reading,
  activeTool,
  noteCount,
  onOpenTool,
  onOpenTools,
  onOpenNotebook,
  onOpenSermon,
  onFocus,
}: ReadingToolbarProps) {
  return (
    <div className={s.bar} data-guide-chrome>
      <div>
        {reading && (
          <>
            {READING_TOOLS.map((t) => (
              <button
                key={t.key}
                type="button"
                className={s.desktop}
                aria-pressed={activeTool === t.key}
                onClick={() => onOpenTool(t.key)}
              >
                {t.label}
              </button>
            ))}
            <button type="button" className={s.phone} onClick={onOpenTools}>
              Nástroje
            </button>
            <i />
            <button type="button" onClick={onFocus}>
              Soustředění
            </button>
          </>
        )}
        <button type="button" className={reading ? s.desktop : undefined} onClick={onOpenSermon}>
          Moje kázání
        </button>
        <button type="button" className={s.notebook} onClick={onOpenNotebook}>
          Zápisník{noteCount > 0 && ` ${noteCount}`}
        </button>
      </div>
    </div>
  );
}
