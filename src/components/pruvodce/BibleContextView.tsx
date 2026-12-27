"use client";

import { useEffect, useState } from "react";
import {
  type BibleTranslation,
  type BibleVerse,
  type ParsedReference,
  TRANSLATION_LABELS,
  parseReferenceForApi,
  readingChapters,
  fetchChapter,
} from "@/lib/getbible";
import { parseReference } from "@/lib/bible-refs";
import { bibleBooks, type BibleBook } from "@/data/bible-books";
import { getBookHistory, type BookHistory } from "@/data/book-history";
import {
  getBookHeadings,
  type BookHeadings,
  type BookPart,
  type ChapterHeadings,
  type SectionHeading,
} from "@/data/chapter-headings";

interface BibleContextViewProps {
  reference: string;
}

/**
 * The Kontext tool: the story behind the book first, then where the preacher's
 * text sits in it, then the neighbouring sections to read.
 *
 * Each layer appears only when we have data for it, so a book without an
 * outline still shows its history and the other way round.
 */
export default function BibleContextView({ reference }: BibleContextViewProps) {
  const parsed = parseReferenceForApi(reference);
  const headings = parsed ? getBookHeadings(parsed.bookNumber) : null;
  const bookId = headings?.bookId ?? parseReference(reference)?.bookId ?? null;
  const book = bibleBooks.find((b) => b.id === bookId) ?? null;
  const history = bookId ? getBookHistory(bookId) : null;

  if (!parsed && !book) {
    return (
      <p className="text-sm text-text-muted">
        {`Nepodařilo se rozpoznat odkaz „${reference}“.`}
      </p>
    );
  }

  if (!headings && !book) {
    return (
      <p className="text-sm text-text-muted">
        Kontext této knihy ještě připravujeme.
      </p>
    );
  }

  return (
    <div className="@container">
      <div className="p-1 @2xl:p-2">
        <h4 className="font-literata text-[23px] font-bold leading-tight text-text @2xl:text-[26px]">
          {headings?.bookName ?? book?.name}
        </h4>

        {history ? (
          <HistoryStory history={history} />
        ) : (
          book && <BookFacts book={book} showStructure={!headings} />
        )}

        {headings && parsed ? (
          <Outline headings={headings} parsed={parsed} />
        ) : (
          <p className="mt-6 text-sm text-text-muted">
            Podrobnou osnovu kapitol pro tuto knihu ještě připravujeme.
          </p>
        )}
      </div>
    </div>
  );
}

function HistoryStory({ history }: { history: BookHistory }) {
  return (
    <>
      <p className="mt-2.5 max-w-[62ch] font-literata text-[17px] leading-[1.75] text-text">
        {history.lead}
      </p>

      {/* A line down the side when narrow, across the top when there is room */}
      <ol className="mt-6 grid @2xl:grid-flow-col @2xl:auto-cols-fr">
        {history.timeline.map((event, i) => (
          <li
            key={event.what}
            className="relative pb-3.5 pl-[22px] text-[15px] leading-[1.45] text-text-muted @2xl:pb-0 @2xl:pl-0 @2xl:pr-3 @2xl:pt-[18px]"
          >
            {i < history.timeline.length - 1 && (
              <span
                aria-hidden
                className="absolute -bottom-2 left-1 top-2 w-px bg-border-strong @2xl:bottom-auto @2xl:left-0 @2xl:right-0 @2xl:top-[5px] @2xl:h-px @2xl:w-auto"
              />
            )}
            <span
              aria-hidden
              className={`absolute left-0 top-[7px] h-[9px] w-[9px] rounded-full @2xl:top-px ${
                event.turningPoint ? "bg-brick" : "bg-sage"
              }`}
            />
            <b className="mr-1.5 text-[15px] font-bold text-text @2xl:block">{event.when}</b>
            {event.what}
            <span className="block text-[14px] text-text-light">{event.ref}</span>
          </li>
        ))}
      </ol>

      <Facts
        rows={[
          [history.speakerLabel ?? "Kdo mluví", history.speaker],
          ["Komu", history.audience],
        ]}
      />

      <details className="mt-5 border-y border-border text-[15px] leading-relaxed">
        <summary className="cursor-pointer py-3 font-semibold text-sage">
          Jak kniha vznikla a co je sporné
        </summary>
        <div className="max-w-[65ch] space-y-3 pb-4 text-text">
          {history.origin.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p>
            <b className="font-semibold">Co je sporné:</b> {history.disputed}
          </p>
          <div className="text-[15px] text-text-light">
            <p>Prameny:</p>
            <ul className="list-disc pl-5">
              {history.sources.map((source) => (
                <li key={source}>{source}</li>
              ))}
            </ul>
          </div>
        </div>
      </details>
    </>
  );
}

/** The short version, for books whose story has not been written yet. */
function BookFacts({ book, showStructure }: { book: BibleBook; showStructure: boolean }) {
  const rows: [string, string][] = [
    ["Druh", book.genre],
    ["Autor", book.author],
    ["Kdy", book.dateRange],
    ["Komu", book.audience],
    ["Témata", book.keyThemes.join(" · ")],
  ];
  if (showStructure) rows.push(["Stavba", book.structure]);
  return <Facts rows={rows} />;
}

function Facts({ rows }: { rows: [label: string, value: string][] }) {
  return (
    <dl className="mt-5 grid text-[15px] leading-relaxed @2xl:grid-cols-[110px_1fr] @2xl:gap-x-4 @2xl:gap-y-2">
      {rows.map(([label, value]) => (
        <div key={label} className="mb-2.5 @2xl:contents">
          <dt className="text-text-light">{label}</dt>
          <dd className="text-text">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Outline({ headings, parsed }: { headings: BookHeadings; parsed: ParsedReference }) {
  const [translation, setTranslation] = useState<BibleTranslation>("cep");
  const reading = readingChapters(parsed);
  const parts = headings.bookStructure ?? [];
  // A reading that runs into the next chapter may also run into the next part.
  const current = new Set(reading.map((piece) => partOf(piece, parts)));
  const nearby = headings.chapters.filter((ch) =>
    reading.some((piece) => Math.abs(ch.chapter - piece.chapter) <= 1)
  );

  return (
    <>
      {parts.length > 0 && (
        <>
          <h5 className="mb-3 mt-9 font-literata text-[18px] font-bold text-text">Kde v knize jsi</h5>
          <div className="space-y-0.5">
            {parts.map((part) => (
              <PartRow key={part.chapters} part={part} isCurrent={current.has(part)} />
            ))}
          </div>
        </>
      )}

      {nearby.length > 0 && (
        <>
          <div className="mt-9 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h5 className="font-literata text-[18px] font-bold text-text">Co je kolem tvého textu</h5>
            <div className="flex items-center gap-1 rounded-lg border border-border bg-white p-0.5">
              {(["cep", "bkr"] as BibleTranslation[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTranslation(t)}
                  aria-pressed={translation === t}
                  className={`rounded-md px-2.5 py-1 text-[14px] font-medium transition-colors ${
                    translation === t ? "bg-sage text-white" : "text-text-light hover:text-text"
                  }`}
                >
                  {TRANSLATION_LABELS[t]}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-1 text-sm text-text-muted">Klepnutím na oddíl si ho přečteš.</p>
          {nearby.map((ch) => (
            <ChapterSections
              key={ch.chapter}
              chapter={ch}
              bookNumber={parsed.bookNumber}
              own={reading.find((piece) => piece.chapter === ch.chapter) ?? null}
              translation={translation}
            />
          ))}
        </>
      )}
    </>
  );
}

/**
 * Neighbouring parts may share a chapter; the later one is the closer match
 * unless an earlier one is limited to exact verses.
 */
function partOf(parsed: ParsedReference, parts: BookPart[]): BookPart | undefined {
  const matching = parts.filter((part) => partContains(part, parsed));
  return matching.find((part) => part.chapters.includes(",")) ?? matching.at(-1);
}

/**
 * Does the preacher's text start in this part? Parts are written as "30–33",
 * "52", or with verses when a part begins or ends mid-chapter: "1,1–18",
 * "1,19–12,50".
 */
function partContains(part: BookPart, parsed: ParsedReference): boolean {
  const [from, to = from] = part.chapters.split("–").map((s) => s.split(",").map(Number));
  // "1,1–18": a bare number after a verse is a verse of the same chapter.
  const end = from.length === 2 && to.length === 1 ? [from[0], to[0]] : to;
  const verse = parsed.verseStart ?? 1;
  const position = parsed.chapter * 1000 + verse;
  return (
    position >= from[0] * 1000 + (from[1] ?? 0) && position <= end[0] * 1000 + (end[1] ?? 999)
  );
}

function PartRow({ part, isCurrent }: { part: BookPart; isCurrent: boolean }) {
  return (
    <div
      className={`grid grid-cols-[56px_1fr] gap-2 rounded-[10px] px-3 py-2 @2xl:grid-cols-[62px_1fr] @2xl:gap-3 ${
        isCurrent ? "bg-brick-pale" : ""
      }`}
    >
      <span
        className={`text-[15px] tabular-nums ${isCurrent ? "font-bold text-brick" : "text-text-light"}`}
      >
        {part.chapters}
      </span>
      <div>
        <p className="text-[15px] font-semibold text-text">
          {part.title}
          {isCurrent && <Here>tady je tvůj text</Here>}
        </p>
        <p
          className={
            isCurrent
              ? "mt-0.5 text-[15px] leading-relaxed text-text"
              : "text-sm leading-relaxed text-text-muted"
          }
        >
          {isCurrent ? part.note ?? part.description : part.description}
        </p>
      </div>
    </div>
  );
}

function Here({ children }: { children: React.ReactNode }) {
  return (
    <span className="ml-1.5 whitespace-nowrap text-[15px] font-semibold text-brick">{children}</span>
  );
}

function ChapterSections({
  chapter,
  bookNumber,
  own,
  translation,
}: {
  chapter: ChapterHeadings;
  bookNumber: number;
  /** The preacher's verses in this chapter, or null when there are none. */
  own: ParsedReference | null;
  translation: BibleTranslation;
}) {
  return (
    <div>
      <p
        className={`mb-0.5 ml-3 mt-4 text-sm font-semibold ${own ? "text-brick" : "text-text-light"}`}
      >
        {`Kapitola ${chapter.chapter}`}
      </p>
      {chapter.sections.map((section) => (
        <SectionRow
          key={section.startVerse}
          section={section}
          bookNumber={bookNumber}
          chapterNumber={chapter.chapter}
          ownVerses={own ? versesWithin(section, own) : null}
          translation={translation}
        />
      ))}
    </div>
  );
}

const verseRange = (start: number, end: number) => (start === end ? `${start}` : `${start}–${end}`);

/** The preacher's verses that fall into this section, or null when none do. */
function versesWithin(section: SectionHeading, parsed: ParsedReference): string | null {
  const runs = parsed.segments
    .filter((s) => s.start <= section.endVerse && s.end >= section.startVerse)
    .map((s) =>
      verseRange(Math.max(s.start, section.startVerse), Math.min(s.end, section.endVerse))
    );
  return runs.length > 0 ? runs.join(".") : null;
}

/** Single section row: click to open its full text. */
function SectionRow({
  section,
  bookNumber,
  chapterNumber,
  ownVerses,
  translation,
}: {
  section: SectionHeading;
  bookNumber: number;
  chapterNumber: number;
  ownVerses: string | null;
  translation: BibleTranslation;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className={`flex w-full items-baseline gap-3 rounded-lg px-3 py-2 text-left text-[15px] text-text transition-colors ${
          ownVerses ? "bg-brick-pale font-semibold" : "hover:bg-cream"
        }`}
      >
        <span className="flex-1">
          {section.title}
          {ownVerses && <Here>{`tvůj text, v. ${ownVerses}`}</Here>}
        </span>
        <span className="shrink-0 text-[15px] font-normal text-text-light">
          {`v. ${verseRange(section.startVerse, section.endVerse)}`}
        </span>
      </button>
      {expanded && (
        <SectionText
          // Remount on a translation change so the old text never lingers.
          key={translation}
          section={section}
          bookNumber={bookNumber}
          chapterNumber={chapterNumber}
          translation={translation}
        />
      )}
    </div>
  );
}

function SectionText({
  section,
  bookNumber,
  chapterNumber,
  translation,
}: {
  section: SectionHeading;
  bookNumber: number;
  chapterNumber: number;
  translation: BibleTranslation;
}) {
  const [verses, setVerses] = useState<BibleVerse[] | "loading" | "failed">("loading");

  useEffect(() => {
    let cancelled = false;
    fetchChapter(bookNumber, chapterNumber, translation).then((chapter) => {
      if (cancelled) return;
      setVerses(
        chapter?.verses.filter(
          (v) => v.verse >= section.startVerse && v.verse <= section.endVerse
        ) ?? "failed"
      );
    });
    return () => {
      cancelled = true;
    };
  }, [bookNumber, chapterNumber, translation, section]);

  if (verses === "loading") {
    return <p className="px-3 py-2 text-sm text-text-muted">Načítám…</p>;
  }
  if (verses === "failed") {
    return (
      <p className="px-3 py-2 text-sm text-text-muted">
        Text se teď nepodařilo načíst. Zkus to za chvíli.
      </p>
    );
  }
  return (
    <div className="max-w-[64ch] px-3 pb-4 pt-1.5 font-literata text-[17px] leading-[1.8] text-text">
      {verses.map((v) => (
        <span key={v.verse}>
          <sup className="mr-0.5 text-[13px] font-semibold text-text-light">{v.verse}</sup>
          {v.text.trim()}{" "}
        </span>
      ))}
    </div>
  );
}
