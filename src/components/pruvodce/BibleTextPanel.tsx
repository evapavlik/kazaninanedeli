"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useCurrentReading } from "@/hooks/useCurrentReading";
import { useLectionaryReading } from "@/hooks/useLectionaryReading";
import { useAnnotations } from "@/hooks/useAnnotations";
import { useSunday, useReadingSlot } from "@/hooks/useSunday";
import { annotationsKey, type ReadingKey } from "@/lib/sunday-storage";
import type { LectionaryReading } from "@/data/lectionary";
import { fetchLectionaryText } from "@/lib/lectionary-text";
import AnnotatedTextDisplay from "./AnnotatedTextDisplay";
import ReadingTabs from "./ReadingTabs";
import TermAnswer from "./TermAnswer";
import ToolPanel from "./ToolPanel";
import s from "./guide.module.css";
import {
  parseReferenceForApi,
  type BibleTranslation,
  TRANSLATION_LABELS,
} from "@/lib/getbible";

/** Source of the Bible text: a specific translation code or "custom" for user-pasted text. */
type TextSource = BibleTranslation | "custom";

const TEXT_SOURCE_LABELS: Record<TextSource, string> = {
  ...TRANSLATION_LABELS,
  custom: "Vlastn\u00ED vklad",
};

/**
 * Readings auto-loaded before the Supabase-by-position bug was fixed may hold
 * the text of a *different* Sunday under the right reference. Once per
 * browser, re-fetch every auto-loaded (non-custom) reading from ČEP. Texts the
 * preacher pasted herself are left alone.
 */
const RESYNC_FLAG = "kazani-readings-resynced";
const RESYNC_VERSION = "1";

interface BibleTextPanelProps {
  /** Sub-step the reader is in; marks remember which pass they come from. */
  step: string;
  /** The tool open above the text, if any. It always shows the active reading. */
  tool: string | null;
  onCloseTool: () => void;
}

export default function BibleTextPanel({ step, tool, onCloseTool }: BibleTextPanelProps) {
  const [savedText, setSavedText] = useLocalStorage<string>(
    "kazani-bible-text",
    ""
  );
  const [savedRef, setSavedRef] = useLocalStorage<string>(
    "kazani-bible-ref",
    ""
  );
  const [savedSource, setSavedSource] = useLocalStorage<TextSource | "">(
    "kazani-bible-source",
    ""
  );
  const [localText, setLocalText] = useState("");
  const [localRef, setLocalRef] = useState("");
  const [localSource, setLocalSource] = useState<TextSource | "">("");
  const [editing, setEditing] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const savedIndicatorRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Fetch current Sunday reading from Supabase (has full markdown text)
  const { data: currentReading, loading: readingLoading } = useCurrentReading();

  // Fetch current Sunday entry from static lectionary (always works, references only)
  const lectionary = useLectionaryReading();

  // The Sunday's three readings. Each has its own slot (text) and its own
  // annotation store, so the preacher can go through the first reading, the
  // epistle and the gospel in turn and come back to any of them without
  // losing a mark. `kazani-bible-*` stays as a mirror of the *active* reading
  // so every tool that reads "the current text" keeps working unchanged.
  const { readings, activeReading, setActiveReading } = useSunday();
  const tabbed = readings.some((r) => r.lectionary !== null);
  const [slot, setSlot] = useReadingSlot(activeReading);
  const [loadingSlot, setLoadingSlot] = useState<ReadingKey | null>(null);
  // „Co to znamená?" — the term being asked about, answered under the text.
  const [askedTerm, setAskedTerm] = useState<string | null>(null);
  const autoLoaded = useRef<Set<string>>(new Set());

  // Marks per reading, for the tab badges.
  const [annFirst] = useLocalStorage<{ annotations?: unknown[] }>(annotationsKey("first"), {});
  const [annSecond] = useLocalStorage<{ annotations?: unknown[] }>(annotationsKey("second"), {});
  const [annGospel] = useLocalStorage<{ annotations?: unknown[] }>(annotationsKey("gospel"), {});
  const counts: Record<ReadingKey, number> = {
    first: annFirst?.annotations?.length ?? 0,
    second: annSecond?.annotations?.length ?? 0,
    gospel: annGospel?.annotations?.length ?? 0,
  };

  // Interactive annotations — per reading when tabbed
  const {
    annotations,
    addAnnotation,
    removeAnnotation,
    updateNote,
    clearAnnotations,
    textMismatch,
    syncHash,
  } = useAnnotations(localText, tabbed ? annotationsKey(activeReading) : undefined);

  useEffect(() => {
    if (tabbed) {
      setLocalText(slot?.text ?? "");
      setLocalRef(slot?.reference ?? "");
      setLocalSource((slot?.source as TextSource | "") ?? "");
      return;
    }
    setLocalText(savedText);
    setLocalRef(savedRef);
    setLocalSource(savedSource);
  }, [tabbed, slot, savedText, savedRef, savedSource]);

  // Mirror the active reading into kazani-bible-* for the tools.
  useEffect(() => {
    if (!tabbed) return;
    const ref = slot?.reference ?? "";
    const text = slot?.text ?? "";
    const source = (slot?.source as TextSource | "") ?? "";
    if (ref !== savedRef) setSavedRef(ref);
    if (text !== savedText) setSavedText(text);
    if (source !== savedSource) setSavedSource(source);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabbed, slot, activeReading]);

  // Persist into the active slot (tabbed) — the mirror follows via the effect above.
  const writeSlot = useCallback(
    (patch: Partial<{ reference: string; text: string; source: TextSource | "" }>) => {
      setSlot((prev) => ({
        reference: patch.reference ?? prev?.reference ?? "",
        text: patch.text ?? prev?.text ?? "",
        source: patch.source ?? prev?.source ?? "",
      }));
    },
    [setSlot]
  );

  const saveText = useCallback(
    (text: string) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        // Manually typed/pasted text → source becomes "custom" (unless already set)
        const becomesCustom = text.trim() && !(tabbed ? slot?.source : savedSource);
        if (tabbed) {
          writeSlot({ text, ...(becomesCustom ? { source: "custom" } : {}) });
        } else {
          setSavedText(text);
          if (becomesCustom) setSavedSource("custom");
        }
        if (becomesCustom) setLocalSource("custom");
        setShowSaved(true);
        if (savedIndicatorRef.current) clearTimeout(savedIndicatorRef.current);
        savedIndicatorRef.current = setTimeout(() => setShowSaved(false), 1500);
      }, 300);
    },
    [tabbed, slot, writeSlot, setSavedText, setSavedSource, savedSource]
  );

  const saveRef = useCallback(
    (ref: string) => {
      if (tabbed) writeSlot({ reference: ref });
      else setSavedRef(ref);
    },
    [tabbed, writeSlot, setSavedRef]
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (savedIndicatorRef.current) clearTimeout(savedIndicatorRef.current);
    };
  }, []);

  const applyReading = (
    reference: string,
    text: string,
    source: TextSource = "custom"
  ) => {
    setLocalRef(reference);
    setLocalText(text);
    setLocalSource(source);
    if (tabbed) {
      writeSlot({ reference, text, source });
    } else {
      setSavedRef(reference);
      setSavedText(text);
      setSavedSource(source);
    }
    setEditing(false);
  };

  /**
   * Fill an empty reading with its lectionary text the first time it is opened,
   * so "go through all three" is three clicks, not three loads. Supabase (full
   * ČEP text) first when it has this reference; otherwise ČEP from getbible,
   * filtered by the parsed reference so discontinuous pericopes stay exact.
   */
  // Storage is read in an effect, so on the very first render every slot looks
  // empty. Acting on that would fetch ČEP over a text the preacher pasted
  // herself. `ready` flips in the same effect pass as the first read, so the
  // next render sees both.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || !tabbed || slot?.text) return;
    const info = readings.find((r) => r.key === activeReading);
    const lect = info?.lectionary;
    if (!lect || autoLoaded.current.has(activeReading)) return;
    autoLoaded.current.add(activeReading);

    // Supabase holds the *last scraped* Sunday, which need not be this one —
    // so never take its reading by position ("second"); only when the
    // reference is the same passage (book, chapter, first verse).
    const want = parseReferenceForApi(lect.reference);
    const fromSupabase = currentReading?.readings.find((r) => {
      const got = parseReferenceForApi(r.reference);
      return (
        want && got &&
        got.bookNumber === want.bookNumber &&
        got.chapter === want.chapter &&
        got.verseStart === want.verseStart
      );
    });
    if (fromSupabase?.text) {
      writeSlot({ reference: lect.reference, text: fromSupabase.text, source: "cep" });
      return;
    }

    // Not cancelled on a tab switch: `writeSlot` is bound to this reading's
    // slot, so a fetch that finishes after the preacher moved on still lands
    // in the right place. Only an unmount drops the result.
    const key = activeReading;
    const write = writeSlot;
    setLoadingSlot(key);
    (async () => {
      const text = await fetchLectionaryText(lect);
      if (!mounted.current) return;
      if (text) write({ reference: lect.reference, text, source: "cep" });
      setLoadingSlot((cur) => (cur === key ? null : cur));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, tabbed, activeReading, slot?.text, readings, currentReading]);

  /** Re-fetch one reading from ČEP for its lectionary reference, overwriting the slot. */
  const reloadReading = useCallback(
    async (key: ReadingKey): Promise<boolean> => {
      const lect = readings.find((r) => r.key === key)?.lectionary;
      if (!lect) return false;
      const text = await fetchLectionaryText(lect);
      if (!mounted.current || !text) return false;
      const raw = localStorage.getItem(`kazani-reading-${key}`);
      // Write through storage + sync event rather than the active slot's setter,
      // since the key being repaired need not be the active one.
      const slotValue = { reference: lect.reference, text, source: "cep" };
      if (raw !== JSON.stringify(slotValue)) {
        localStorage.setItem(`kazani-reading-${key}`, JSON.stringify(slotValue));
        window.dispatchEvent(new CustomEvent("kazani:local-storage", { detail: { key: `kazani-reading-${key}` } }));
      }
      return true;
    },
    [readings]
  );

  useEffect(() => {
    if (!ready || !tabbed) return;
    if (localStorage.getItem(RESYNC_FLAG) === RESYNC_VERSION) return;
    localStorage.setItem(RESYNC_FLAG, RESYNC_VERSION);
    for (const r of readings) {
      if (!r.lectionary) continue;
      try {
        const stored = JSON.parse(localStorage.getItem(`kazani-reading-${r.key}`) ?? "null");
        if (stored && stored.text && stored.source !== "custom") void reloadReading(r.key);
      } catch {
        /* unreadable slot — auto-load will fill it */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, tabbed, readings]);

  const hasText = localText.trim().length > 0;
  const showTextarea = !hasText || editing;

  // Show reading suggestion when no text is entered yet (single-text mode only —
  // when tabbed, the readings load themselves).
  // Prefer Supabase (has full text), fall back to static lectionary (always works).
  const showSupabaseSuggestion =
    !tabbed && !hasText && !readingLoading && currentReading && currentReading.readings.length > 0;
  const showLectionarySuggestion = !tabbed && !hasText && !showSupabaseSuggestion && lectionary.entry;

  const currentReadingInfo = readings.find((r) => r.key === activeReading);

  const reload = async () => {
    if (localSource === "custom" && !window.confirm("Nahradit tvůj vložený text textem z ČEP?")) return;
    setLoadingSlot(activeReading);
    await reloadReading(activeReading);
    setLoadingSlot((cur) => (cur === activeReading ? null : cur));
  };

  // The bar with the readings travels with the page and stops at the top, so
  // however long the text or the tool is, it stays clear which reading this is.
  const edgeRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    if (!edgeRef.current) return;
    const seen = new IntersectionObserver(([e]) =>
      setStuck(!e.isIntersecting && e.boundingClientRect.top < 0)
    );
    seen.observe(edgeRef.current);
    return () => seen.disconnect();
  }, []);

  /** Put the beginning of the text or the tool right under the bar. */
  const toStart = (onlyFromBelow = false) => {
    if (!bodyRef.current || !barRef.current) return;
    const past = bodyRef.current.getBoundingClientRect().top - barRef.current.offsetHeight;
    if (onlyFromBelow && past >= 0) return;
    window.scrollTo({ top: window.scrollY + past, behavior: "instant" });
  };

  // Another reading and another tool start from their beginning. Moving to
  // another step closes the tool as well, but then the guide leads the page.
  const shown = useRef({ step, tool, activeReading });
  useEffect(() => {
    const was = shown.current;
    shown.current = { step, tool, activeReading };
    if (was.step !== step) return;
    if (was.tool !== tool) toStart();
    else if (was.activeReading !== activeReading) toStart(!tool);
  }, [step, tool, activeReading]);

  const status =
    loadingSlot === activeReading
      ? "Načítám text…"
      : showSaved
        ? "Uloženo"
        : hasText && localSource
          ? TEXT_SOURCE_LABELS[localSource]
          : "";
  const actions = (
    <>
      <span role="status">{status}</span>
      {tabbed && hasText && !editing && currentReadingInfo?.lectionary && (
        <button type="button" className={s.quiet} title="Stáhnout text tohoto čtení znovu z ČEP" onClick={reload}>
          Načíst znovu
        </button>
      )}
      {hasText && (
        <button type="button" className={s.quiet} onClick={() => setEditing(!editing)}>
          {editing ? "Hotovo" : "Upravit"}
        </button>
      )}
    </>
  );

  return (
    <section aria-label="Biblický text">
      <div ref={edgeRef} className={s.edge} data-guide-chrome />
      <div ref={barRef} className={`${s.now} ${stuck ? s.stuck : ""}`} data-guide-chrome>
        <div className={`${s.wrap} ${s.nowRow}`}>
          {tabbed ? (
            <div role="tablist" aria-label="Čtení této neděle" className={s.tabs}>
              <ReadingTabs
                readings={readings}
                active={activeReading}
                counts={counts}
                onSelect={(k) => {
                  if (k === activeReading) return toStart(!tool);
                  setEditing(false);
                  setAskedTerm(null);
                  setActiveReading(k);
                }}
              />
            </div>
          ) : (
            hasText && localRef && <b className={s.nowRef}>{localRef}</b>
          )}
          {tool ? (
            <button type="button" className={`${s.quiet} ${s.nowClose}`} onClick={onCloseTool}>
              Zavřít<span className={s.long}> nástroj</span>
            </button>
          ) : (
            <div className={`${s.act} ${s.actWide}`}>{actions}</div>
          )}
        </div>
      </div>

      <div ref={bodyRef} className={`${s.wrap} ${s.reading} ${s.readingBody}`}>
        {localRef && (
          <p className={s.focusRef}>
            {tabbed && currentReadingInfo?.label} <b>{localRef}</b>
          </p>
        )}
        {tool ? (
          <ToolPanel
            key={`${tool} ${savedRef}`}
            toolKey={tool}
            reference={savedRef}
            onClose={onCloseTool}
            inReading
          />
        ) : null}
        {/* Where the bar has no room for them, they stay with the text. */}
        <div className={`${s.act} ${s.actNarrow}`} data-guide-chrome>{actions}</div>

        {/* Sunday reading suggestion when empty */}
        {showSupabaseSuggestion && (
          <SundaySuggestion reading={currentReading} onApply={applyReading} />
        )}
        {showLectionarySuggestion && (
          <LectionarySuggestion entry={lectionary.entry!} onApply={applyReading} />
        )}

        {textMismatch && hasText && !editing && (
          <div className={s.hint} role="status" data-guide-chrome>
            <b>Text se změnil,</b> poznámky nemusí odpovídat.{" "}
            <button type="button" className={s.quiet} onClick={syncHash}>
              Ponechat
            </button>{" "}
            <button type="button" className={s.quiet} onClick={clearAnnotations}>
              Smazat poznámky
            </button>
          </div>
        )}

        {showTextarea ? (
          <div style={{ maxWidth: 760 }}>
            <input
              type="text"
              className={s.input}
              aria-label="Odkaz na text"
              value={localRef}
              placeholder="Odkaz, např. Mk 4,1–20"
              onChange={(e) => {
                setLocalRef(e.target.value);
                saveRef(e.target.value);
              }}
            />
            <textarea
              className={s.input}
              style={{ marginTop: 12, minHeight: 280 }}
              aria-label="Text perikopy"
              value={localText}
              placeholder="Vlož text perikopy…"
              onChange={(e) => {
                setLocalText(e.target.value);
                saveText(e.target.value);
              }}
            />
          </div>
        ) : (
          <AnnotatedTextDisplay
            key={activeReading}
            text={localText}
            annotations={annotations}
            onAdd={(start, end, selected, category) => addAnnotation(start, end, selected, category, step)}
            onRemove={removeAnnotation}
            onUpdateNote={updateNote}
            onAsk={setAskedTerm}
            answer={
              askedTerm && (
                <TermAnswer
                  term={askedTerm}
                  reference={localRef}
                  text={localText}
                  readingLabel={tabbed ? currentReadingInfo?.label : undefined}
                  onClose={() => setAskedTerm(null)}
                />
              )
            }
          />
        )}
      </div>
    </section>
  );
}

/** Compact card showing current Sunday's readings from CČSH lectionary */
function SundaySuggestion({
  reading,
  onApply,
}: {
  reading: NonNullable<ReturnType<typeof useCurrentReading>["data"]>;
  onApply: (reference: string, text: string, source?: TextSource) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-3 rounded-lg border border-brick/15 bg-white/70 p-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between text-left"
      >
        <div>
          <p className="text-[14px] font-semibold text-brick">
            {`Tuto ned\u011Bli v CC\u0160H`}
          </p>
          <p className="mt-0.5 text-[14px] font-medium text-text">
            {reading.sundayTitle}
          </p>
        </div>
        <svg
          width="14"
          height="14"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`shrink-0 text-text-light transition-transform ${expanded ? "rotate-180" : ""}`}
        >
          <path d="M5 8l5 5 5-5" />
        </svg>
      </button>

      {expanded && (
        <div className="mt-3 space-y-2">
          {reading.readings.map((r) => (
            <button
              key={r.type}
              onClick={() => onApply(r.reference, r.text, "cep")}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-all hover:bg-brick-pale"
            >
              <span className="shrink-0 text-[14px] font-semibold text-text-light">
                {r.label}
              </span>
              <span className="flex-1 truncate text-[14px] font-medium text-text">
                {r.reference}
              </span>
              <span className="shrink-0 text-[14px] text-brick">
                {`Použít`}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Card showing current Sunday's readings from static CČSH lectionary
 * (works without Supabase). Fetches full text from ČEP on demand.
 */
function LectionarySuggestion({
  entry,
  onApply,
}: {
  entry: NonNullable<ReturnType<typeof useLectionaryReading>["entry"]>;
  onApply: (reference: string, text: string, source?: TextSource) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const readings = [
    { key: "first", label: entry.readings.first?.label, data: entry.readings.first },
    { key: "second", label: entry.readings.second?.label, data: entry.readings.second },
    { key: "gospel", label: entry.readings.gospel?.label, data: entry.readings.gospel },
  ].filter((r) => r.data !== null && r.data !== undefined) as Array<{
    key: string;
    label: string;
    data: LectionaryReading;
  }>;

  const handleFetch = async (r: LectionaryReading) => {
    setLoadingKey(r.reference);
    setError(null);
    try {
      const text = await fetchLectionaryText(r);
      if (!text) {
        setError(`Nepoda\u0159ilo se na\u010d\u00EDst ${r.reference} z \u010CEP.`);
        setLoadingKey(null);
        return;
      }
      onApply(r.reference, text, "cep");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Chyba p\u0159i na\u010D\u00EDt\u00E1n\u00ED textu."
      );
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <div className="mt-3 rounded-lg border border-brick/15 bg-white/70 p-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between text-left"
      >
        <div>
          <p className="text-[14px] font-semibold text-brick">
            {`Tuto ned\u011Bli v C\u010CSH`}
          </p>
          <p className="mt-0.5 text-[14px] font-medium text-text">
            {entry.sundayName}
          </p>
        </div>
        <svg
          width="14"
          height="14"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`shrink-0 text-text-light transition-transform ${expanded ? "rotate-180" : ""}`}
        >
          <path d="M5 8l5 5 5-5" />
        </svg>
      </button>

      {expanded && (
        <div className="mt-3 space-y-2">
          <p className="text-[14px] text-text-light">
            {`Klikni na \u010Dten\u00ED \u2014 na\u010Dte se text z \u010CEP p\u0159ekladu.`}
          </p>
          {readings.map((r) => {
            const isLoading = loadingKey === r.data.reference;
            return (
              <button
                key={r.key}
                onClick={() => handleFetch(r.data)}
                disabled={isLoading}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-all hover:bg-brick-pale disabled:opacity-50"
              >
                <span className="shrink-0 text-[14px] font-semibold text-text-light">
                  {r.label}
                </span>
                <span className="flex-1 truncate text-[14px] font-medium text-text">
                  {r.data.reference}
                </span>
                <span className="shrink-0 text-[14px] text-brick">
                  {isLoading ? `Na\u010D\u00EDt\u00E1m\u2026` : `Načíst`}
                </span>
              </button>
            );
          })}
          {error && (
            <p className="text-[14px] text-brick">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}
