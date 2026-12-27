"use client";

import LiturgicalCalendar from "@/components/tools/LiturgicalCalendar";
import BibleContextView from "./BibleContextView";
import CommentaryPanel from "./CommentaryPanel";
import OriginalLanguagesPanel from "./OriginalLanguagesPanel";
import SermonInspirationPanel from "./SermonInspirationPanel";
import TranslationCompare from "./TranslationCompare";
import s from "./guide.module.css";

const TOOL_LABELS: Record<string, string> = {
  translations: "Překlady vedle sebe",
  bookContext: "Kontext knihy",
  liturgy: "Liturgický kalendář",
  originals: "Slova v originále",
  commentary: "Komentář",
  sermons: "Kázání jiných",
};

interface ToolPanelProps {
  toolKey: string;
  reference: string;
  onClose: () => void;
}

/**
 * An on-demand tool. The guide leads and the tools are helpers, so a tool
 * never opens inside the guide: it opens above the text, at full width.
 */
export default function ToolPanel({ toolKey, reference, onClose }: ToolPanelProps) {
  return (
    <section className={s.tool} data-guide-chrome>
      <h2>{TOOL_LABELS[toolKey] ?? toolKey}</h2>
      <button type="button" className={s.close} onClick={onClose}>
        Zavřít
      </button>
      {toolKey === "translations" && <TranslationCompare reference={reference} />}
      {toolKey === "bookContext" && <BibleContextView reference={reference} />}
      {toolKey === "liturgy" && <LiturgicalCalendar />}
      {toolKey === "originals" && <OriginalLanguagesPanel reference={reference} />}
      {toolKey === "commentary" && reference && <CommentaryPanel reference={reference} />}
      {toolKey === "sermons" && reference && <SermonInspirationPanel reference={reference} />}
    </section>
  );
}
