"use client";

import { useRef, useState } from "react";
import type { SermonArtifacts } from "@/hooks/useSermonArtifacts";
import { useAiNotes } from "@/hooks/useAiNotes";
import { useSunday } from "@/hooks/useSunday";
import { readStream } from "./TermAnswer";

interface FeedbackCardProps {
  artifacts: SermonArtifacts;
  /** „kde:" — selects the quoted place in the sermon. */
  onLocate: (quote: string) => void;
  /**
   * Puts a proposed paragraph into the sermon after the paragraph holding
   * `after` (or at the end), and selects it so it gets rewritten right away.
   */
  onInsert: (paragraph: string, after?: string) => void;
}

interface Proposal {
  text: string;
  busy: boolean;
  error?: string;
}

interface Point {
  text: string;
  where?: string;
}
interface Section {
  heading: string;
  points: Point[];
}

const HEADINGS = ["Co se podařilo", "Na čem ještě zapracovat"] as const;

/** What stands before the first heading: whether the sermon is done. */
const verdictOf = (text: string) => text.split(/^\s*#/m)[0].replace(/\*\*/g, "").trim();

/** The stream comes as „## Nadpis / - bod / kde: úryvek" — fold it into sections as it arrives. */
function parse(text: string): Section[] {
  const sections: Section[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const heading = line.replace(/^[#*\s]+|[*:\s]+$/g, "");
    if ((HEADINGS as readonly string[]).includes(heading)) {
      sections.push({ heading, points: [] });
      continue;
    }
    const cur = sections[sections.length - 1];
    if (!cur) continue;
    const where = line.match(/^[-*]?\s*kde:\s*(.+)$/i);
    if (where) {
      const last = cur.points[cur.points.length - 1];
      if (last) last.where = where[1].replace(/^[„"“]+|["“”]+$/g, "").trim();
      continue;
    }
    const point = line.match(/^[-*•]\s+(.+)$/);
    if (point) cur.points.push({ text: point[1].replace(/\*\*/g, "") });
    else {
      const last = cur.points[cur.points.length - 1];
      if (last) last.text += ` ${line.replace(/\*\*/g, "")}`;
    }
  }
  return sections;
}

/** What the preacher wrote about the sermon before writing it — labelled, non-empty only. */
export function preparationLines(a: SermonArtifacts): string[] {
  const fields: [keyof SermonArtifacts, string][] = [
    ["sermonThesis", "Teze kázání"],
    ["centralIdea", "Centrální myšlenka textu"],
    ["outlinePoints", "Osnova"],
    ["listenerSituation", "Situace posluchačů"],
    ["textListenerBridge", "Most text–život"],
    ["illustrations", "Ilustrace"],
    ["takeaway", "Co si mají odnést"],
  ];
  return fields
    .filter(([k]) => a[k]?.trim())
    .map(([k, label]) => `${label}: ${a[k].trim().replace(/\s+/g, " ")}`);
}

/**
 * The sermon text read by a colleague — on request, under the text. Two
 * sections: what works, what still needs work. Each point names a place in
 * the text; clicking it selects that place. Nothing is rewritten.
 */
export default function FeedbackCard({ artifacts, onLocate, onInsert }: FeedbackCardProps) {
  const [text, setText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [reviewed, setReviewed] = useState<string>("");
  // Proposals keyed by "section:point" — only for „Na čem ještě zapracovat".
  const [proposals, setProposals] = useState<Record<string, Proposal>>({});
  // The last whole feedback; it survives closing the card, so asking again checks it.
  const previous = useRef({ sunday: "", text: "" });
  const { add } = useAiNotes();
  const sunday = useSunday();

  const sermon = artifacts.sermonText ?? "";

  const requestBase = () => ({
    sunday: sunday.entry?.sundayName ?? "",
    readings: sunday.readings
      .filter((r) => r.lectionary)
      .map((r) => ({ label: r.label, reference: r.lectionary!.reference })),
    sermonText: sermon,
    preparation: preparationLines(artifacts),
  });
  const words = sermon.trim() ? sermon.trim().split(/\s+/).length : 0;
  const tooShort = words < 40;
  const stale = text !== null && !busy && sermon !== reviewed;

  const run = async () => {
    if (busy || tooShort) return;
    setBusy(true);
    setError(null);
    setSaved(false);
    setText("");
    setProposals({});
    setReviewed(sermon);
    const base = requestBase();
    try {
      const res = await fetch("/api/ai/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...base, ...(previous.current.sunday === base.sunday ? { previous: previous.current.text } : {}) }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || `Chyba ${res.status}`);
      }
      let whole = "";
      await readStream(res, (s) => {
        whole += s;
        setText(whole);
      });
      // A late failure is appended in brackets; a torn answer is nothing to check against.
      if (!/\n\n\[[^\]]+\]$/.test(whole)) previous.current = { sunday: base.sunday, text: whole };
    } catch (e) {
      setError(e instanceof Error ? e.message : "Zpětnou vazbu se nepodařilo sestavit.");
    } finally {
      setBusy(false);
    }
  };

  // A shape for one point, from her own material — streamed into a box under
  // the point, never into the text until she clicks.
  const propose = async (key: string, point: Point) => {
    setProposals((p) => ({ ...p, [key]: { text: "", busy: true } }));
    try {
      const res = await fetch("/api/ai/propose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...requestBase(), point: point.text, where: point.where }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || `Chyba ${res.status}`);
      }
      await readStream(res, (chunk) =>
        setProposals((p) => ({ ...p, [key]: { ...p[key], text: (p[key]?.text ?? "") + chunk } })),
      );
      setProposals((p) => ({ ...p, [key]: { ...p[key], busy: false } }));
    } catch (e) {
      const error = e instanceof Error ? e.message : "Návrh se nepodařilo sestavit.";
      setProposals((p) => ({ ...p, [key]: { text: "", busy: false, error } }));
    }
  };

  const dropProposal = (key: string) =>
    setProposals((p) => {
      const next = { ...p };
      delete next[key];
      return next;
    });

  const saveNote = () => {
    if (!text) return;
    const sections = parse(text)
      .map((s) => `${s.heading}:\n${s.points.map((p) => `• ${p.text}`).join("\n")}`)
      .join("\n\n");
    const plain = [verdictOf(text), sections].filter(Boolean).join("\n\n");
    add({ kind: "feedback", reference: "", text: plain });
    setSaved(true);
  };

  const readingsLine = sunday.readings
    .filter((r) => r.lectionary)
    .map((r) => r.lectionary!.reference)
    .join(" · ");
  const thesis = artifacts.sermonThesis?.trim();

  return (
    <div className="mt-3">
      {text === null ? (
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={run}
            disabled={tooShort}
            title={tooShort ? "Nejdřív napiš aspoň pár odstavců" : "Co se podařilo a na čem ještě zapracovat"}
            className="flex items-center gap-2 rounded-lg border border-sage/40 bg-sage-pale px-3 py-2 text-[14px] font-semibold text-sage transition-colors hover:bg-[#dfece8] disabled:opacity-50"
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 3h12v8H6l-4 3z" />
              <path d="M5 6.5h6M5 8.5h4" />
            </svg>
            {`Chci zpětnou vazbu`}
          </button>
          <span className="text-[14px] italic text-text-light">
            {`Co se podařilo a na čem ještě zapracovat. Nepřepisuje, jen ukazuje.`}
          </span>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-sage/35 bg-[#fbfdfc]">
          <div className="border-b border-sage/20 bg-sage-pale px-3.5 py-2.5">
            <div className="font-literata text-[15px] font-bold text-text">{`Zpětná vazba`}</div>
            <div className="mt-0.5 text-[14px] leading-snug text-text-muted">
              {thesis ? (
                <>
                  {`Čteno vedle tvé teze `}
                  <b className="font-semibold text-text">{`„${thesis.length > 90 ? thesis.slice(0, 90) + "…" : thesis}"`}</b>
                  {readingsLine ? ` a čtení · ${readingsLine}` : ""}
                </>
              ) : readingsLine ? (
                `Čteno vedle čtení · ${readingsLine}`
              ) : (
                `Čteno bez tvé přípravy — teze a osnova jsou zatím prázdné`
              )}
            </div>
          </div>

          {error ? (
            <p className="px-3.5 py-3 text-[14px] text-brick">{error}</p>
          ) : (
            <div className="px-3.5 pb-1 pt-3">
              {verdictOf(text) && (
                <p className="mb-3 font-literata text-[15px] leading-[1.6] text-text">{verdictOf(text)}</p>
              )}
              {parse(text).map((s) => (
                <div key={s.heading} className="mb-3">
                  <h4 className="mb-1 flex items-center gap-2 font-literata text-[15px] font-bold text-text">
                    <span
                      className={`h-2 w-2 rounded-full ${s.heading === HEADINGS[0] ? "bg-sage" : "bg-brick"}`}
                    />
                    {s.heading}
                  </h4>
                  {s.points.map((p, i) => {
                    const key = `${s.heading}:${i}`;
                    const prop = proposals[key];
                    const canPropose = s.heading === HEADINGS[1] && !busy;
                    return (
                    <div
                      key={i}
                      className="flex gap-2.5 border-t border-border py-2 text-[14px] leading-[1.6] text-text first:border-t-0"
                    >
                      <span className="mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-cream text-[14px] font-bold text-text-muted">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        {p.text}
                        {p.where && (
                          <button
                            onClick={() => onLocate(p.where!)}
                            title="Najít v textu"
                            className="mt-1 block border-l-2 border-sand pl-2 text-left font-literata text-[14px] italic text-text-muted hover:border-brick hover:text-text"
                          >
                            <span className="mr-1 font-sans text-[14px] font-semibold not-italic text-text-light">
                              kde:
                            </span>
                            {`„${p.where}"`}
                          </button>
                        )}
                        {canPropose && !prop && (
                          <button
                            onClick={() => propose(key, p)}
                            className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-border bg-white px-2 py-1 text-[14px] font-semibold text-text-muted hover:border-brick hover:text-brick"
                          >
                            {`✎ Navrhni, jak to rozvést`}
                          </button>
                        )}
                        {prop && (
                          <div className="mt-2 rounded-lg border border-dashed border-brick/35 bg-brick-pale px-3 py-2.5">
                            <p className="mb-1 text-[14px] font-bold text-brick">
                              {`Návrh — z tvé přípravy, přepiš si ho`}
                            </p>
                            {prop.error ? (
                              <p className="text-[14px] text-brick">{prop.error}</p>
                            ) : (
                              <div className="font-literata text-[14px] leading-[1.65] text-text">
                                {prop.text
                                  .split(/\n{2,}/)
                                  .filter((x) => x.trim())
                                  .map((para, j) => (
                                    <p key={j} className="mb-1.5 last:mb-0">
                                      {para.trim()}
                                    </p>
                                  ))}
                                {prop.busy && <span className="animate-pulse text-brick">{"▍"}</span>}
                              </div>
                            )}
                            {!prop.busy && (
                              <>
                                {!prop.error && (
                                  <p className="mt-1 text-[14px] italic text-text-light">
                                    {p.where
                                      ? `Vloží se za odstavec s „${p.where.length > 40 ? p.where.slice(0, 40) + "…" : p.where}". Je to jen tvar — slova si nech svoje.`
                                      : `Vloží se na konec. Je to jen tvar — slova si nech svoje.`}
                                  </p>
                                )}
                                <div className="mt-1.5 flex justify-end gap-1.5">
                                  <button
                                    onClick={() => dropProposal(key)}
                                    className="rounded-md border border-border bg-white px-2 py-1 text-[14px] font-semibold text-text-muted hover:text-text"
                                  >
                                    {`Zahodit`}
                                  </button>
                                  <button
                                    onClick={() => propose(key, p)}
                                    className="rounded-md border border-border bg-white px-2 py-1 text-[14px] font-semibold text-text-muted hover:border-brick hover:text-brick"
                                  >
                                    {`Jinak`}
                                  </button>
                                  {!prop.error && (
                                    <button
                                      onClick={() => {
                                        onInsert(prop.text.trim(), p.where);
                                        dropProposal(key);
                                      }}
                                      className="rounded-md bg-brick px-2 py-1 text-[14px] font-semibold text-white hover:bg-brick/90"
                                    >
                                      {`Vložit do textu`}
                                    </button>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    );
                  })}
                </div>
              ))}
              {busy && (
                <p className="mb-2 text-[14px] text-text-light">
                  {text ? <span className="animate-pulse text-sage">{"▍"}</span> : `Čtu kázání…`}
                </p>
              )}
            </div>
          )}

          {stale && (
            <p className="mx-3.5 mb-2 rounded-lg border border-[#f0dcb0] bg-[#fff7e6] px-2.5 py-1.5 text-[14px] text-[#7a5a12]">
              {`Text kázání se od té doby změnil — zpětná vazba je k předchozí verzi.`}
            </p>
          )}

          {!busy && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3.5 py-2 text-[14px] text-text-light">
              <span>{`Zpětná vazba není známka. Kázání je tvoje — vezmi si, co ti sedí.`}</span>
              <span className="flex gap-1.5">
                <button
                  onClick={run}
                  className="rounded-lg border border-border bg-white px-2.5 py-1 text-[14px] font-semibold text-text-muted hover:border-sage hover:text-sage"
                >
                  {`Znovu`}
                </button>
                {!error && (
                  <button
                    onClick={saveNote}
                    disabled={saved}
                    className="rounded-lg bg-sage px-2.5 py-1 text-[14px] font-semibold text-white hover:bg-sage-light disabled:opacity-60"
                  >
                    {saved ? `Uloženo ✓` : `Uložit do zápisníku`}
                  </button>
                )}
                <button
                  onClick={() => setText(null)}
                  className="rounded-lg px-2.5 py-1 text-[14px] font-semibold text-text-muted hover:text-text"
                >
                  {`Zavřít`}
                </button>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
