"use client";

import LiturgicalCalendar from "@/components/tools/LiturgicalCalendar";
import BibleContextView from "./BibleContextView";
import CommentaryPanel from "./CommentaryPanel";
import OriginalLanguagesPanel from "./OriginalLanguagesPanel";
import SermonInspirationPanel from "./SermonInspirationPanel";
import TranslationCompare from "./TranslationCompare";
import s from "./guide.module.css";

/** What each tool is called, and how the name joins the reading it is about. */
const TOOL_LABELS: Record<string, { title: string; about?: string }> = {
  translations: { title: "Překlady vedle sebe", about: "Překlady vedle sebe: " },
  bookContext: { title: "Kontext knihy", about: "Kontext knihy k " },
  liturgy: { title: "Liturgický kalendář" },
  originals: { title: "Slova v originále", about: "Slova v originále: " },
  commentary: { title: "Komentář", about: "Komentář k " },
  sermons: { title: "Kázání jiných", about: "Kázání jiných k " },
};

interface ToolPanelProps {
  toolKey: string;
  reference: string;
  onClose: () => void;
  /** Shown under the bar with the readings, which has its own way to close. */
  inReading?: boolean;
}

/**
 * An on-demand tool. The guide leads and the tools are helpers, so a tool
 * never opens inside the guide: it opens above the text, at full width.
 * Tools are long, so the title says which reading this is, and the way back to
 * the text waits at the end too.
 */
export default function ToolPanel({ toolKey, reference, onClose, inReading = false }: ToolPanelProps) {
  const label = TOOL_LABELS[toolKey];
  return (
    <section className={s.tool} data-guide-chrome>
      <h2>{label?.about && reference ? label.about + reference : (label?.title ?? toolKey)}</h2>
      {!inReading && (
        <button type="button" className={s.close} onClick={onClose}>
          Zavřít
        </button>
      )}
      {toolKey === "translations" && <TranslationCompare reference={reference} />}
      {toolKey === "bookContext" && <BibleContextView reference={reference} />}
      {toolKey === "liturgy" && <LiturgicalCalendar />}
      {toolKey === "originals" && <OriginalLanguagesPanel reference={reference} />}
      {toolKey === "commentary" && reference && <CommentaryPanel reference={reference} />}
      {toolKey === "sermons" && reference && <SermonInspirationPanel reference={reference} />}
      {inReading && (
        <button type="button" className={`${s.quiet} ${s.toolEnd}`} onClick={onClose}>
          {reference ? `Zavřít a číst ${reference}` : "Zavřít a číst"}
        </button>
      )}
    </section>
  );
}
