"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import {
  parseReferenceForApi,
  readingChapters,
  verseInReference,
  anchorToReference,
  fetchChapter,
  fetchChapterHelloAo,
  isOldTestament,
  type BibleChapter,
  type BibleVerse,
  type ParsedReference,
} from "@/lib/getbible";
import guide from "./guide.module.css";
import NotePicker, { pickerPosition } from "./NotePicker";
import { useTranslationNotes, type TranslationNote } from "@/hooks/useTranslationNotes";
import { annotationCategories, type CategoryId } from "@/data/annotation-categories";

interface TranslationCompareProps {
  reference: string;
}

/**
 * How the translations line up against each other.
 *
 * Both modes align *by verse*, which is what comparing actually means: side-by
 * -side prose columns drift apart after the first verse (the translations have
 * different lengths), so finding v33 means hunting for it in each column
 * separately. "verse" stacks the translations under a verse number and reads
 * top-down; "table" puts each verse on one row so a difference sits at the same
 * height across all columns.
 */
type CompareMode = "verse" | "table";

const MODES: { id: CompareMode; label: string }[] = [
  { id: "verse", label: "Po verši" },
  { id: "table", label: "Tabulka" },
];

interface TranslationOption {
  key: string;
  label: (isOT: boolean) => string;
  /** What this one is good for, in two or three words. */
  about: string;
  load: (ref: ParsedReference, isOT: boolean) => Promise<BibleChapter | null>;
  /** Hebrew or Greek — the source text, set in a serif face and (for Hebrew) RTL. */
  isOriginal?: boolean;
  ntOnly?: boolean;
  credit?: (isOT: boolean) => React.ReactNode;
}

/**
 * Everything the comparison can show, in reading order: what a preacher reads
 * most comes first, the source text you consult once something looks odd last.
 */
const OPTIONS: TranslationOption[] = [
  {
    key: "cep",
    label: () => "ČEP",
    about: "text tvé přípravy",
    load: (r) => fetchChapter(r.bookNumber, r.chapter, "cep"),
    credit: () => "Český ekumenický překlad © Česká biblická společnost",
  },
  {
    key: "bkr",
    label: () => "Kralická",
    about: "z roku 1613",
    load: (r) => fetchChapter(r.bookNumber, r.chapter, "bkr"),
    credit: () => "Kralická: verše očíslované podle ČEP",
  },
  {
    key: "b21",
    label: () => "Bible 21",
    about: "dnešní čeština",
    load: (r) => fetchChapterHelloAo(r.bookNumber, r.chapter, "b21"),
    credit: () => (
      <>
        {`Bible, překlad 21. století © Biblion, z. s., `}
        <LicenseLink href="https://creativecommons.org/licenses/by-nc-nd/4.0/">CC BY-NC-ND 4.0</LicenseLink>
      </>
    ),
  },
  {
    key: "snc",
    label: () => "Slovo na cestu",
    about: "volné převyprávění",
    ntOnly: true,
    load: (r) => fetchChapterHelloAo(r.bookNumber, r.chapter, "snc"),
    credit: () => (
      <>
        {`Biblica® Open Slovo na cestu © Biblica, Inc., `}
        <LicenseLink href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</LicenseLink>
      </>
    ),
  },
  {
    key: "original",
    label: (isOT) => (isOT ? "Hebrejsky" : "Řecky"),
    about: "původní jazyk",
    isOriginal: true,
    load: (r, isOT) => fetchChapterHelloAo(r.bookNumber, r.chapter, isOT ? "wlc" : "textusreceptus"),
    credit: (isOT) =>
      isOT ? "Hebrejsky: masoretský text, *psané a (čtené) znění" : "Řecky: Textus receptus",
  },
];

const DEFAULT_KEYS = ["cep", "bkr", "original"];

/**
 * Verses of a reading that spans two chapters ("Mk 14,1-15,47") share one list,
 * so inside this component those of the second chapter are numbered 15001 and
 * up. Notes are stored with the chapter and the plain verse number.
 */
const CHAPTER_STEP = 1000;
const verseKey = (verse: number, chapter?: number) => (chapter ?? 0) * CHAPTER_STEP + verse;
const splitKey = (key: number) => {
  const chapter = Math.floor(key / CHAPTER_STEP);
  return { verse: key % CHAPTER_STEP, ...(chapter > 0 && { chapter }) };
};

interface TranslationSource {
  key: string;
  label: string;
  /** Every chapter the reading touches; null while any is still on its way. */
  verses: BibleVerse[] | null;
  isOriginal?: boolean;
  isRTL?: boolean;
}

export default function TranslationCompare({
  reference,
}: TranslationCompareProps) {
  // Both remembered across visits — a preacher who prefers the table, or likes
  // Bible 21 alongside, shouldn't have to re-pick it every Sunday.
  const [mode, setMode] = useLocalStorage<CompareMode>("kazani-compare-mode", "verse");
  const [savedKeys, setSavedKeys] = useLocalStorage<string[]>(
    "kazani-compare-translations",
    DEFAULT_KEYS
  );

  const parsed = useMemo(() => parseReferenceForApi(reference), [reference]);
  const pieces = useMemo(() => (parsed ? readingChapters(parsed) : []), [parsed]);
  const isOT = parsed ? isOldTestament(parsed.bookNumber) : false;

  const available = useMemo(() => OPTIONS.filter((o) => !(o.ntOnly && isOT)), [isOT]);
  // Never empty: someone who kept only Slovo na cestu still gets a text when
  // the reading comes from the Old Testament.
  const selected = useMemo(() => {
    const keys = Array.isArray(savedKeys) ? savedKeys : DEFAULT_KEYS;
    const picked = available.filter((o) => keys.includes(o.key));
    return picked.length > 0 ? picked : available.slice(0, 1);
  }, [available, savedKeys]);

  const toggle = (key: string) => {
    const shown = selected.map((o) => o.key);
    if (!shown.includes(key)) {
      setSavedKeys((prev) => [
        ...new Set([...(Array.isArray(prev) ? prev : []), ...shown, key]),
      ]);
    } else if (shown.length > 1) {
      setSavedKeys((prev) => (Array.isArray(prev) ? prev : shown).filter((k) => k !== key));
    }
  };

  // Chapters by "book:chapter:translation"; "error" when the source failed.
  // Keyed rather than reset per reading, so a late response can never land
  // under a different pericope and switching back costs nothing.
  const [chapters, setChapters] = useState<Record<string, BibleVerse[] | "error">>({});
  const inFlight = useRef(new Set<string>());
  const idFor = useCallback(
    (key: string, piece: ParsedReference) => `${piece.bookNumber}:${piece.chapter}:${key}`,
    []
  );
  /** Half a reading would pass for the whole one, so one missing chapter fails it. */
  const hasFailed = useCallback(
    (key: string) => pieces.some((piece) => chapters[idFor(key, piece)] === "error"),
    [pieces, chapters, idFor]
  );

  useEffect(() => {
    for (const option of selected) {
      for (const piece of pieces) {
        const id = idFor(option.key, piece);
        if (chapters[id] || inFlight.current.has(id)) continue;
        inFlight.current.add(id);
        option.load(piece, isOT).then((chapter) => {
          inFlight.current.delete(id);
          setChapters((prev) => ({ ...prev, [id]: chapter?.verses ?? "error" }));
        });
      }
    }
  }, [pieces, isOT, selected, chapters, idFor]);

  const failed = selected.filter((o) => hasFailed(o.key));
  const retry = () =>
    setChapters((prev) => {
      const next = { ...prev };
      for (const o of failed)
        for (const piece of pieces)
          if (next[idFor(o.key, piece)] === "error") delete next[idFor(o.key, piece)];
      return next;
    });

  const sources: TranslationSource[] = useMemo(
    () =>
      selected
        .filter((o) => !hasFailed(o.key))
        .map((o) => {
          const loaded = pieces.map((piece) => chapters[idFor(o.key, piece)]);
          return {
            key: o.key,
            label: o.label(isOT),
            verses: loaded.every((verses) => Array.isArray(verses))
              ? loaded.flatMap((verses, i) => inOneList(verses, pieces[i], i > 0))
              : null,
            isOriginal: o.isOriginal,
            isRTL: o.isOriginal && isOT,
          };
        }),
    [selected, chapters, idFor, hasFailed, isOT, pieces]
  );
  const anyLoaded = sources.some((s) => s.verses);

  // Every verse any source has, in order — a translation missing one verse must
  // not shift the rest out of alignment. Segment-aware: discontinuous pericopes
  // ("Mt 13,31-33.44-52") keep exactly the verses the lectionary prescribes.
  const verseNumbers: number[] = useMemo(() => {
    const all = new Set<number>();
    for (const s of sources)
      for (const v of s.verses ?? []) {
        const { verse, chapter } = splitKey(v.verse);
        const piece = chapter ? pieces[1] : pieces[0];
        if (piece && verseInReference(verse, piece)) all.add(v.verse);
      }
    return [...all].sort((a, b) => a - b);
  }, [sources, pieces]);

  /** "12", or "15,12" when the reading spans two chapters. */
  const verseLabel = (key: number) => {
    const { verse, chapter } = splitKey(key);
    return pieces.length > 1 ? `${chapter ?? pieces[0].chapter},${verse}` : `${verse}`;
  };

  // ---- Notes -------------------------------------------------------------
  // Selection popup and composers live here rather than in the two layout
  // components, so a note behaves identically whichever mode is on screen.
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { notes: stored, add, update, remove } = useTranslationNotes(reference);
  const notes = useMemo(
    () => stored.map((n) => ({ ...n, verse: verseKey(n.verse, n.chapter) })),
    [stored]
  );

  const [pendingSelection, setPendingSelection] = useState<PendingSelection | null>(null);
  const closePicker = useCallback(() => setPendingSelection(null), []);
  const [verseDraft, setVerseDraft] = useState<number | null>(null);
  /** Id of the mark whose note is being written. */
  const [editingNote, setEditingNote] = useState<string | null>(null);

  /**
   * Read the current DOM selection and, if it sits inside one translation's
   * text, offer the category popup. Mirrors AnnotatedTextDisplay: mouseup for
   * pointers, `selectionchange` for touch, where long-press never fires mouseup.
   */
  const updateSelectionFromDom = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) {
      setPendingSelection(null);
      return;
    }
    const range = selection.getRangeAt(0);
    const quote = selection.toString().trim();
    if (quote.length < 2) {
      setPendingSelection(null);
      return;
    }
    if (
      !containerRef.current?.contains(range.startContainer) ||
      !containerRef.current?.contains(range.endContainer)
    ) {
      setPendingSelection(null);
      return;
    }

    // Which column and which verse the selection sits in.
    const start = range.startContainer;
    const el = (start.nodeType === 1 ? (start as HTMLElement) : start.parentElement);
    const holder = el?.closest<HTMLElement>("[data-source-key]");
    const verseEl = el?.closest<HTMLElement>("[data-verse]");
    if (!holder || !verseEl) {
      setPendingSelection(null);
      return;
    }

    setPendingSelection({
      at: pickerPosition(range, false),
      quote,
      verse: Number(verseEl.dataset.verse),
      sourceKey: holder.dataset.sourceKey || "",
      sourceLabel: holder.dataset.sourceLabel || "",
    });
  }, [setPendingSelection]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onSelectionChange = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(updateSelectionFromDom, 300);
    };
    document.addEventListener("selectionchange", onSelectionChange);
    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("selectionchange", onSelectionChange);
    };
  }, [updateSelectionFromDom]);

  /**
   * Picking a category saves the mark straight away — same as marking in the
   * main text, where the note is something you add afterwards if you have one.
   * Nothing to confirm, nothing to lose by not confirming.
   */
  const startMark = useCallback(
    (category: CategoryId) => {
      if (!pendingSelection) return;
      add({
        reference,
        ...splitKey(pendingSelection.verse),
        sourceKey: pendingSelection.sourceKey,
        sourceLabel: pendingSelection.sourceLabel,
        quote: pendingSelection.quote,
        category,
        note: "",
      });
      setPendingSelection(null);
      window.getSelection()?.removeAllRanges();
    },
    [pendingSelection, setPendingSelection, add, reference]
  );

  const saveVerseNote = useCallback(
    (note: string) => {
      if (verseDraft === null) return;
      if (note.trim()) {
        add({
          reference,
          ...splitKey(verseDraft),
          sourceKey: "",
          sourceLabel: "",
          note: note.trim(),
        });
      }
      setVerseDraft(null);
    },
    [verseDraft, add, reference]
  );

  // Don't render anything if no reference
  if (!reference.trim()) return null;

  if (!parsed) {
    return (
      <p className="py-4 text-center text-[14px] leading-relaxed text-text-muted">
        {`Nepodařilo se rozpoznat odkaz. Zkus formát např. „Mk 4,1–20“.`}
      </p>
    );
  }

  const noteProps: NoteProps = {
    verseLabel,
    notes,
    onRemoveNote: remove,
    verseDraft,
    onStartVerseNote: setVerseDraft,
    onSaveVerseNote: saveVerseNote,
    onCancelVerseNote: () => setVerseDraft(null),
    editingNote,
    onStartEditNote: setEditingNote,
    onSaveEditNote: (id, note) => {
      update(id, note);
      setEditingNote(null);
    },
    onCancelEditNote: () => setEditingNote(null),
  };

  return (
    /* No viewport breakpoints anywhere below. The old layout keyed three prose
       columns off `lg:grid-cols-3` — a *viewport* breakpoint — so in the 330px
       guide rail on a wide screen it still asked for three columns and got
       ~90px each. Both modes here are width-safe by construction: the verse
       layout stacks, the table scrolls. */
    <section>
      <div>
          <div
            className="mb-4 flex flex-wrap gap-2"
            role="group"
            aria-label="Které překlady chceš vidět"
          >
            {available.map((o) => (
              <TranslationToggle
                key={o.key}
                label={o.label(isOT)}
                about={o.about}
                on={selected.includes(o)}
                onClick={() => toggle(o.key)}
              />
            ))}
          </div>

          {failed.length > 0 && (
            <div
              role="status"
              className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[10px] border border-border bg-cream/60 px-3 py-2.5"
            >
              <p className="text-[14px] leading-[1.6] text-text-muted">
                {`Teď se nepodařilo načíst: ${failed.map((o) => o.label(isOT)).join(", ")}.`}
              </p>
              <button
                onClick={retry}
                className="rounded-[7px] border border-sage/40 bg-white px-3 py-1 text-[14px] font-semibold text-sage transition-colors hover:border-sage"
              >
                {`Zkusit znovu`}
              </button>
            </div>
          )}

          {/* Nothing to read yet, but something is on its way */}
          {!anyLoaded && sources.length > 0 && (
            <div className="flex items-center justify-center gap-2 py-8">
              <svg
                className="h-4 w-4 animate-spin text-sage"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="opacity-25"
                />
                <path
                  d="M4 12a8 8 0 018-8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="opacity-75"
                />
              </svg>
              <span className="text-[14px] text-text-muted">
                {`Načítám…`}
              </span>
            </div>
          )}

          {anyLoaded && (
            <>
              <div
                className="mb-2 flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="Podoba porovnání"
              >
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    role="tab"
                    aria-selected={mode === m.id}
                    onClick={() => setMode(m.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-[14px] font-semibold transition-all ${
                      mode === m.id
                        ? "border-brick bg-brick-pale text-brick"
                        : "border-border bg-white text-text-muted hover:text-text"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <p className="mb-4 text-[14px] italic text-text-light">
                {`Označ myší kus textu, nebo přidej poznámku k celému verši — obojí se uloží do zápisníku.`}
              </p>

              <div ref={containerRef} onMouseUp={updateSelectionFromDom}>
                {mode === "verse" ? (
                  <VerseByVerse sources={sources} verseNumbers={verseNumbers} {...noteProps} />
                ) : (
                  <CompareTable sources={sources} verseNumbers={verseNumbers} {...noteProps} />
                )}
              </div>
              {verseNumbers.length === 0 && (
                <p className="py-4 text-center text-[14px] italic text-text-muted">
                  {`Tyto verše v kapitole nejsou. Zkontroluj prosím odkaz.`}
                </p>
              )}

              <Credits options={selected.filter((o) => !failed.includes(o))} isOT={isOT} />
            </>
          )}
      </div>

      {pendingSelection && (
        <NotePicker position={pendingSelection.at} onSelect={startMark} onClose={closePicker} />
      )}

    </section>
  );
}

// ---------------------------------------------------------------------------
// Note plumbing shared by both layouts
// ---------------------------------------------------------------------------

interface PendingSelection {
  at: { left: number; top: number };
  quote: string;
  verse: number;
  sourceKey: string;
  sourceLabel: string;
}

interface NoteProps {
  verseLabel: (verse: number) => string;
  notes: TranslationNote[];
  onRemoveNote: (id: string) => void;
  verseDraft: number | null;
  onStartVerseNote: (verse: number) => void;
  onSaveVerseNote: (note: string) => void;
  onCancelVerseNote: () => void;
  editingNote: string | null;
  onStartEditNote: (id: string) => void;
  onSaveEditNote: (id: string, note: string) => void;
  onCancelEditNote: () => void;
}

const CATEGORY_BY_ID = Object.fromEntries(
  annotationCategories.map((c) => [c.id, c])
) as Record<CategoryId, (typeof annotationCategories)[number]>;

/** One translation's checkbox: its name and, underneath, what it is good for. */
function TranslationToggle({
  label,
  about,
  on,
  onClick,
}: {
  label: string;
  about: string;
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button
      aria-pressed={on}
      onClick={onClick}
      className={`flex items-start gap-2 rounded-[11px] border py-2 pl-2.5 pr-3 text-left transition-colors hover:border-sage ${
        on ? "border-sage bg-sage-pale" : "border-border bg-white"
      }`}
    >
      <span
        className={`mt-px grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border-[1.5px] ${
          on ? "border-sage bg-sage text-white" : "border-border-strong bg-white text-transparent"
        }`}
      >
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M2 6.5 5 9.5 10 3" />
        </svg>
      </span>
      <span>
        <span className="block text-[15px] font-semibold leading-snug text-text">{label}</span>
        <span className="block text-[14px] leading-snug text-text-light">{about}</span>
      </span>
    </button>
  );
}

function LicenseLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="underline">
      {children}
    </a>
  );
}

/** Attribution the licences ask for — only for what is on screen. */
function Credits({ options, isOT }: { options: TranslationOption[]; isOT: boolean }) {
  const credited = options.filter((o) => o.credit);
  if (credited.length === 0) return null;
  return (
    <p className="mt-4 border-t border-border pt-3 text-[14px] leading-[1.6] text-text-light">
      {credited.map((o, i) => (
        <span key={o.key}>
          {i > 0 && " · "}
          {o.credit?.(isOT)}
        </span>
      ))}
    </p>
  );
}

/** A chapter's verses as they stand in the shared list — see CHAPTER_STEP. */
function inOneList(verses: BibleVerse[], piece: ParsedReference, isSecond: boolean): BibleVerse[] {
  const anchored = verses.map((v) => anchorToReference(v, piece));
  if (!isSecond) return anchored;
  return anchored.map((v) => ({
    ...v,
    verse: verseKey(v.verse, piece.chapter),
    verseThrough: v.verseThrough && verseKey(v.verseThrough, piece.chapter),
  }));
}

/** One verse in one source, with the marks painted in — or why it isn't there. */
function VerseText({
  source,
  verse,
  notes,
}: {
  source: TranslationSource;
  verse: number;
  notes: TranslationNote[];
}) {
  if (!source.verses) return <Aside>{`Načítám…`}</Aside>;
  const text = source.verses.find((v) => v.verse === verse)?.text;
  if (text) {
    return withMarks(
      text,
      notes.filter((n) => n.verse === verse && n.sourceKey === source.key)
    );
  }
  // Slovo na cestu retells some verses together and files them under the first;
  // the Kralická does it mostly with psalm titles, and says which verses.
  const joined = source.verses.some((v) =>
    source.key === "snc"
      ? v.verse < verse && splitKey(v.verse).chapter === splitKey(verse).chapter
      : v.verse < verse && verse <= (v.verseThrough ?? v.verse)
  );
  return joined ? (
    <Aside>{`(spojeno s předchozím veršem)`}</Aside>
  ) : (
    <Aside>{"—"}</Aside>
  );
}

function Aside({ children }: { children: React.ReactNode }) {
  return <span className="italic text-text-light">{children}</span>;
}

const bodyClass = (s: TranslationSource) =>
  `text-[15px] leading-[1.75] text-text ${s.isOriginal ? "font-serif" : "font-literata"}`;

/**
 * Paint the marked phrases into a verse. Marks are stored as the quoted text
 * rather than character offsets: a translation is refetched on every visit, so
 * a substring survives that round trip where an offset into a particular
 * rendering would not.
 */
function withMarks(text: string, marks: TranslationNote[]): React.ReactNode {
  const spans = marks
    .map((n) => ({ note: n, at: n.quote ? text.indexOf(n.quote) : -1 }))
    .filter((s) => s.at >= 0)
    .sort((a, b) => a.at - b.at);

  if (spans.length === 0) return text;

  const out: React.ReactNode[] = [];
  let cursor = 0;
  for (const { note, at } of spans) {
    if (at < cursor) continue; // overlapping marks — keep the first
    const quote = note.quote as string;
    if (at > cursor) out.push(text.slice(cursor, at));
    out.push(
      <mark
        key={note.id}
        data-cat={note.category}
        className={guide.mark}
        title={note.note || undefined}
      >
        {quote}
      </mark>
    );
    cursor = at + quote.length;
  }
  if (cursor < text.length) out.push(text.slice(cursor));
  return out;
}

/**
 * The notes attached to one verse, shown right under it. A mark starts without
 * a note — clicking it opens the field, so writing something is an offer rather
 * than a step you have to get past.
 */
function VerseNotes({
  verse,
  notes,
  onRemove,
  editingNote,
  onStartEditNote,
  onSaveEditNote,
  onCancelEditNote,
}: {
  verse: number;
  notes: TranslationNote[];
  onRemove: (id: string) => void;
} & Pick<NoteProps, "editingNote" | "onStartEditNote" | "onSaveEditNote" | "onCancelEditNote">) {
  const mine = notes.filter((n) => n.verse === verse);
  if (mine.length === 0) return null;

  return (
    <div className="mt-2 flex flex-col gap-1.5">
      {mine.map((n) =>
        editingNote === n.id ? (
          <NoteEditor
            key={n.id}
            initial={n.note}
            quote={n.quote}
            onSave={(text) => onSaveEditNote(n.id, text)}
            onCancel={onCancelEditNote}
          />
        ) : (
          <div
            key={n.id}
            className="flex items-start gap-2 rounded-[9px] border border-sage/25 bg-sage-pale/50 px-2.5 py-2"
          >
            <span className="shrink-0 pt-[2px] text-[14px] font-bold text-sage">
              {n.category ? CATEGORY_BY_ID[n.category]?.name : "Verš"}
            </span>
            <button
              onClick={() => onStartEditNote(n.id)}
              className="min-w-0 flex-1 text-left text-[14px] leading-[1.6] text-text hover:underline"
              title="Upravit poznámku"
            >
              {n.quote && <em className="text-text-muted">{`„${n.quote}" — `}</em>}
              {n.note || (
                <span className="italic text-text-light">{`přidat poznámku…`}</span>
              )}
            </button>
            <button
              onClick={() => onRemove(n.id)}
              aria-label="Smazat poznámku"
              className="shrink-0 rounded p-0.5 text-text-light transition-colors hover:text-brick"
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 4L4 12M4 4l8 8" />
              </svg>
            </button>
          </div>
        )
      )}
    </div>
  );
}

/** Shared text field for writing a note — on a mark or on a whole verse. */
function NoteEditor({
  initial,
  quote,
  placeholder,
  saveLabel,
  onSave,
  onCancel,
}: {
  initial?: string;
  quote?: string;
  placeholder?: string;
  saveLabel?: string;
  onSave: (note: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(initial ?? "");
  return (
    <div className="rounded-[10px] border border-sage bg-sage-pale/40 p-2.5">
      {quote && (
        <p className="mb-1.5 border-l-2 border-sage pl-2 font-literata text-[14px] italic text-text-muted">
          {`„${quote}"`}
        </p>
      )}
      <textarea
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder ?? `Poznámka…`}
        className="min-h-[54px] w-full resize-y bg-transparent text-[15px] leading-[1.65] text-text outline-none placeholder:text-text-light"
      />
      <div className="mt-1.5 flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="rounded-[7px] border border-border bg-white px-3 py-1 text-[14px] font-semibold text-text-muted"
        >
          {`Zrušit`}
        </button>
        <button
          onClick={() => onSave(value.trim())}
          className="rounded-[7px] bg-sage px-3 py-1 text-[14px] font-semibold text-white transition-colors hover:bg-sage-light"
        >
          {saveLabel ?? `Uložit`}
        </button>
      </div>
    </div>
  );
}

/** „+ poznámka" — quiet until you are at the verse, then offered. */
function AddNoteButton({ onClick, compact }: { onClick: () => void; compact?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border border-border bg-white font-semibold text-text-light opacity-0 transition-all hover:border-sage hover:text-sage focus-visible:opacity-100 group-hover:opacity-100 ${
        compact ? "px-1.5 py-0.5 text-[14px]" : "px-2.5 py-[3px] text-[14px]"
      }`}
    >
      {compact ? "+" : `+ poznámka`}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Layouts
// ---------------------------------------------------------------------------

/**
 * Verse number as a heading, translations stacked beneath it. Reads top-down,
 * one verse at a time, and holds up at any width — so it is the default.
 */
function VerseByVerse({
  sources,
  verseNumbers,
  verseLabel,
  notes,
  onRemoveNote,
  verseDraft,
  onStartVerseNote,
  onSaveVerseNote,
  onCancelVerseNote,
  editingNote,
  onStartEditNote,
  onSaveEditNote,
  onCancelEditNote,
}: {
  sources: TranslationSource[];
  verseNumbers: number[];
} & NoteProps) {
  return (
    <div>
      {verseNumbers.map((n) => (
        <div
          key={n}
          data-verse={n}
          className="group border-t border-border py-3.5 first:border-t-0 first:pt-0"
        >
          <div className="mb-1.5 flex items-center gap-2.5">
            <p className="font-literata text-[15px] font-bold text-brick">
              {verseLabel(n)}
            </p>
            <AddNoteButton onClick={() => onStartVerseNote(n)} />
          </div>

          {sources.map((s) => (
            <div key={s.key} className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 py-0.5">
              <p className="pt-[5px] text-[14px] font-bold leading-tight text-sage">
                {s.label}
              </p>
              <p
                className={bodyClass(s)}
                dir={s.isRTL ? "rtl" : undefined}
                data-source-key={s.key}
                data-source-label={s.label}
              >
                <VerseText source={s} verse={n} notes={notes} />
              </p>
            </div>
          ))}

          <VerseNotes
            verse={n}
            notes={notes}
            onRemove={onRemoveNote}
            editingNote={editingNote}
            onStartEditNote={onStartEditNote}
            onSaveEditNote={onSaveEditNote}
            onCancelEditNote={onCancelEditNote}
          />
          {verseDraft === n && (
            <NoteEditor
              placeholder={`Co tě u toho napadlo? Např. „Kralická ‚zadělala\', ČEP ‚vmísí\' — kvas pak v těstě není vidět, a přece prokvasí všecko."`}
              saveLabel={`Uložit do zápisníku`}
              onSave={onSaveVerseNote}
              onCancel={onCancelVerseNote}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * One row per verse, one column per translation. A difference sits at the same
 * height across all columns, so it is visible without hunting for it. Scrolls
 * sideways rather than squeezing when the container is too narrow.
 */
function CompareTable({
  sources,
  verseNumbers,
  verseLabel,
  notes,
  onRemoveNote,
  verseDraft,
  onStartVerseNote,
  onSaveVerseNote,
  onCancelVerseNote,
  editingNote,
  onStartEditNote,
  onSaveEditNote,
  onCancelEditNote,
}: {
  sources: TranslationSource[];
  verseNumbers: number[];
} & NoteProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="w-[58px] border-b border-border pb-2.5 pr-3 text-left" />
            {sources.map((s) => (
              <th
                key={s.key}
                className="min-w-[170px] border-b border-border px-3 pb-2.5 text-left text-[14px] font-bold text-sage"
              >
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {verseNumbers.map((n) => {
            const mine = notes.filter((x) => x.verse === n);
            const extra = mine.length > 0 || verseDraft === n;
            return (
              <tr key={n} data-verse={n} className="group align-top">
                <td className={`py-2.5 pr-3 ${extra ? "" : "border-b border-border"}`}>
                  <span className="font-literata text-[15px] font-bold text-brick">{verseLabel(n)}</span>
                  <span className="ml-1.5 inline-block">
                    <AddNoteButton compact onClick={() => onStartVerseNote(n)} />
                  </span>
                </td>
                {sources.map((s, i) => (
                  <td
                    key={s.key}
                    dir={s.isRTL ? "rtl" : undefined}
                    data-source-key={s.key}
                    data-source-label={s.label}
                    className={`px-3 py-2.5 ${extra ? "" : "border-b border-border"} ${bodyClass(s)}`}
                  >
                    <VerseText source={s} verse={n} notes={notes} />
                    {/* Notes hang off the last column so they get the full row width. */}
                    {extra && i === sources.length - 1 && (
                      <div className="font-jakarta">
                        <VerseNotes
            verse={n}
            notes={notes}
            onRemove={onRemoveNote}
            editingNote={editingNote}
            onStartEditNote={onStartEditNote}
            onSaveEditNote={onSaveEditNote}
            onCancelEditNote={onCancelEditNote}
          />
                        {verseDraft === n && (
                          <NoteEditor
              placeholder={`Co tě u toho napadlo? Např. „Kralická ‚zadělala\', ČEP ‚vmísí\' — kvas pak v těstě není vidět, a přece prokvasí všecko."`}
              saveLabel={`Uložit do zápisníku`}
              onSave={onSaveVerseNote}
              onCancel={onCancelVerseNote}
            />
                        )}
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
