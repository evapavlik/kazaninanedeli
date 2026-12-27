"use client";

import { useState } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSunday, formatCzechDate } from "@/hooks/useSunday";
import s from "./guide.module.css";
import type { ArchivedSunday } from "@/lib/sunday-storage";

/**
 * Shown when the work on the desk belongs to a different Sunday than the one
 * the calendar points at — typically after a break. The app noticed; the
 * preacher doesn't have to go looking for a button.
 */
export function ReturningBanner() {
  const sunday = useSunday();
  const [dialog, setDialog] = useState(false);
  // When even the Sunday can't be named, at least say which text it is.
  const [currentRef] = useLocalStorage<string>("kazani-bible-ref", "");
  if (!sunday.stale || !sunday.target) return null;

  const oldName = sunday.meta?.name;
  const oldDate = sunday.meta?.id && sunday.meta.id !== "unknown" ? formatCzechDate(sunday.meta.id) : null;
  const summary = sunday.summary;
  const whatIsThere = [
    summary?.annotations ? `${summary.annotations} označení` : null,
    summary?.translationNotes ? `${summary.translationNotes} poznámek k překladům` : null,
    summary?.hasSermonText ? "text kázání" : summary?.centralIdea ? "centrální myšlenka" : null,
  ].filter(Boolean);

  return (
    <>
      <div className={s.wrap} data-guide-chrome>
        <div className={s.banner}>
          <div>
            <b>Vítej zpátky.</b>{" "}
            {oldName ? (
              <>
                Na stole ti leží <b>{oldName}</b>
                {oldDate ? ` (${oldDate})` : ""}.
              </>
            ) : (
              <>
                Na stole ti leží rozpracovaná příprava
                {currentRef ? <> k textu <b>{currentRef}</b></> : null}
                {whatIsThere.length > 0 ? ` (${whatIsThere.join(", ")})` : ""}.
              </>
            )}
            <small>
              Kalendář teď míří na {formatCzechDate(sunday.target.id)}, {sunday.target.name}.
            </small>
          </div>
          <button type="button" className={s.quiet} onClick={sunday.continueOld}>
            Pokračovat v minulé
          </button>
          <button type="button" className={s.btn} onClick={() => setDialog(true)}>
            {`Připravit ${formatCzechDate(sunday.target.id).replace(/ \d{4}$/, "")}`}
          </button>
        </div>
      </div>
      {dialog && <NewSundayDialog onClose={() => setDialog(false)} />}
    </>
  );
}

/** What to do with the unfinished Sunday before starting the next: keep it, or let it go. */
export function NewSundayDialog({ onClose }: { onClose: () => void }) {
  const sunday = useSunday();
  const summary = sunday.summary;
  const name = sunday.meta?.name ?? "Rozpracovaná příprava";

  const parts: string[] = [];
  if (summary) {
    if (summary.annotations) parts.push(`${summary.annotations} označení v textu`);
    if (summary.translationNotes) parts.push(`${summary.translationNotes} poznámek k překladům`);
    if (summary.hasSermonText) parts.push("text kázání");
    else if (summary.centralIdea) parts.push("centrální myšlenka");
  }

  const choose = (keep: boolean) => {
    sunday.startNew(keep);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-text/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-sunday-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] rounded-2xl bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,.25)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="new-sunday-title" className="mb-2 font-literata text-[17px] font-bold text-text">
          {`Rozpracovaná neděle`}
        </h2>
        <p className="text-[15px] leading-relaxed text-text-muted">
          {`Než začneš novou, co s tím, co máš rozpracované?`}
        </p>
        <div className="my-4 rounded-[10px] bg-cream px-3.5 py-2.5 text-[14px] leading-relaxed">
          <b className="text-text">{name}</b>
          {parts.length > 0 && <span className="block text-text-muted">{parts.join(" · ")}</span>}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-[14px] font-semibold text-text-muted hover:text-text"
          >
            {`Zpět`}
          </button>
          <button
            onClick={() => choose(false)}
            className="rounded-lg px-3 py-1.5 text-[14px] font-semibold text-brick hover:underline"
          >
            {`Zahodit`}
          </button>
          <button
            onClick={() => choose(true)}
            className="rounded-lg bg-brick px-3.5 py-1.5 text-[14px] font-semibold text-white hover:bg-brick-light"
          >
            {`Uložit do archivu a začít novou`}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Past Sundays. A preacher's sermons are worth coming back to. */
export function SundayArchive() {
  const sunday = useSunday();
  if (sunday.archive.length === 0) return null;

  return (
    <section className={s.archive} data-guide-chrome>
      <h3>Minulé neděle</h3>
      <ul>
        {sunday.archive.map((a) => (
          <ArchiveRow key={a.meta.id} item={a} onRestore={() => sunday.restore(a.meta.id)} />
        ))}
      </ul>
    </section>
  );
}

function ArchiveRow({ item, onRestore }: { item: ArchivedSunday; onRestore: () => void }) {
  const bits = [
    item.meta.id !== "unknown" ? formatCzechDate(item.meta.id) : null,
    item.status === "done" ? "hotovo" : "rozpracováno",
  ].filter(Boolean);

  return (
    <li>
      <div>
        <b>{item.meta.name}</b>
        <small>{bits.join(", ")}</small>
      </div>
      <button
        type="button"
        className={s.quiet}
        title="Vrátit na stůl. Současná příprava se uloží do archivu."
        onClick={onRestore}
      >
        Otevřít
      </button>
    </li>
  );
}
