/**
 * getBible.net API v2 client
 * Fetches Bible chapters in Czech translations (CEP, BKR)
 */

import { KRALICKA_ABSENT_CHAPTERS, KRALICKA_RUNS } from "@/data/kralicka-versification";

export type BibleTranslation = "cep" | "bkr" | "b21" | "snc" | "wlc" | "textusreceptus";

/**
 * How long to wait for a Bible API response before giving up. Without this a
 * stalled connection leaves the reader staring at a spinner indefinitely; with
 * it the fetch aborts and the caller's catch resolves to null (the "no text"
 * state) after a bounded wait.
 */
const FETCH_TIMEOUT_MS = 8000;

export interface BibleVerse {
  chapter: number;
  verse: number;
  /** Set when the text also covers the following verses, up to this one. */
  verseThrough?: number;
  name: string;
  text: string;
}

export interface BibleChapter {
  bookNumber: number;
  chapter: number;
  verses: BibleVerse[];
  translation: BibleTranslation;
}

/** Czech abbreviation \u2192 getbible.net book number */
const ABBREV_TO_BOOK_NUMBER: Record<string, number> = {
  // Old Testament — abbreviations
  "Gn": 1, "Ex": 2, "Lv": 3, "Nu": 4, "Dt": 5,
  "Joz": 6, "Sd": 7, "Rt": 8,
  "1Sam": 9, "2Sam": 10, "Sam": 9, "S": 9,
  "1Kr\u00E1l": 11, "2Kr\u00E1l": 12, "Kr\u00E1l": 11,
  "1Pa": 13, "2Pa": 14,
  "Ezd": 15, "Neh": 16, "Est": 17,
  "Job": 18, "Jb": 18, "\u017D": 19, "Z": 19,
  "P\u0159": 20, "Kaz": 21, "P\u00EDs": 22,
  "Iz": 23, "Jr": 24, "Pl": 25,
  "Ez": 26, "Dan": 27,
  "Oz": 28, "Jl": 29, "Am": 30, "Abd": 31,
  "Jon": 32, "Mi": 33, "Na": 34, "Abk": 35,
  "Sf": 36, "Ag": 37, "Za": 38, "Mal": 39,
  // Old Testament — full Czech names
  "Genesis": 1, "Exodus": 2, "Leviticus": 3, "Numeri": 4, "Deuteronomium": 5,
  "Jozue": 6, "Soudc\u016F": 7, "R\u00FAt": 8,
  "Samuel": 9, "Kr\u00E1lovsk\u00E1": 11,
  "Paralipomenon": 13,
  "Ezdr\u00E1\u0161": 15, "Nehemj\u00E1\u0161": 16, "Ester": 17,
  "J\u00F3b": 18, "\u017Dalmy": 19, "\u017Dalm": 19,
  "P\u0159\u00EDslov\u00ED": 20, "Kazatel": 21, "P\u00EDse\u0148": 22,
  "Izaj\u00E1\u0161": 23, "Jeremj\u00E1\u0161": 24, "Pl\u00E1\u010D": 25,
  "Ezechiel": 26, "Daniel": 27,
  "Oze\u00E1\u0161": 28, "Joel": 29, "Amos": 30, "Abdij\u00E1\u0161": 31,
  "Jon\u00E1\u0161": 32, "Miche\u00E1\u0161": 33, "Nahum": 34, "Habakuk": 35,
  "Sofonj\u00E1\u0161": 36, "Haggeus": 37, "Zacharj\u00E1\u0161": 38, "Malachi\u00E1\u0161": 39,
  // New Testament — abbreviations
  "Mt": 40, "Mk": 41, "Lk": 42, "J": 43,
  "Sk": 44,
  "\u0158": 45, "R": 45,
  "1Kor": 46, "2Kor": 47, "Kor": 46, "K": 46,
  "Gal": 48, "Ga": 48, "Ef": 49, "Fp": 50, "Kol": 51, "Ko": 51,
  "1Sol": 52, "2Sol": 53, "Sol": 52, "Te": 52,
  "1Tim": 54, "2Tim": 55, "Tim": 54, "Tm": 54,
  "Tt": 56, "Fm": 57,
  "\u017Dd": 58, "Zd": 58,
  "Jk": 59,
  "1Pt": 60, "2Pt": 61, "Pt": 60,
  "1J": 62, "2J": 63, "3J": 64,
  "Jud": 65, "Ju": 65, "Zj": 66,
  // New Testament — full Czech names
  "Matou\u0161": 40, "Marek": 41, "Markus": 41, "Luk\u00E1\u0161": 42, "Jan": 43,
  "Skutky": 44,
  "\u0158\u00EDman\u016Fm": 45,
  "Korintsk\u00FDm": 46, "Galatsk\u00FDm": 48, "Efezsk\u00FDm": 49,
  "Filipsk\u00FDm": 50, "Kolosk\u00FDm": 51, "Solunsk\u00FDm": 52,
  "Timoteovi": 54, "Titovi": 56, "Filemonovi": 57,
  "\u017Did\u016Fm": 58, "Jakub": 59, "Petr": 60,
  "Juda": 65, "Zjeven\u00ED": 66,
};

/** First volume of each two-part book; the second one follows it directly. */
const TWO_VOLUME_BOOKS = new Set([9, 11, 13, 46, 52, 54, 60]);

/**
 * "1K" / "1 Kor" / "2 Korintským" \u2192 book number. A numeral that makes no sense
 * for the book gives null rather than the unnumbered book: "1 Jan" is a letter,
 * not the Gospel.
 */
function lookupBook(volume: number | null, name: string): number | null {
  if (volume === null) return ABBREV_TO_BOOK_NUMBER[name] ?? null;

  const exact = ABBREV_TO_BOOK_NUMBER[`${volume}${name}`];
  if (exact) return exact;

  const base = ABBREV_TO_BOOK_NUMBER[name];
  if (base === 43 && volume <= 3) return 61 + volume; // Jan \u2192 1\u20133J
  if (TWO_VOLUME_BOOKS.has(base) && volume <= 2) return base + volume - 1;
  return null;
}

/** Book number \u2192 standard Czech abbreviation (CČSH conventions: 1Pt, 1K, 1J, 1Sol, 1Tm) */
const BOOK_NUMBER_TO_ABBREV: Record<number, string> = {
  1: "Gn", 2: "Ex", 3: "Lv", 4: "Nu", 5: "Dt",
  6: "Joz", 7: "Sd", 8: "Rt",
  9: "1S", 10: "2S",
  11: "1Kr\u00E1l", 12: "2Kr\u00E1l",
  13: "1Pa", 14: "2Pa",
  15: "Ezd", 16: "Neh", 17: "Est",
  18: "Jb", 19: "\u017D", 20: "P\u0159", 21: "Kaz", 22: "P\u00EDs",
  23: "Iz", 24: "Jr", 25: "Pl",
  26: "Ez", 27: "Dan",
  28: "Oz", 29: "Jl", 30: "Am", 31: "Abd",
  32: "Jon", 33: "Mi", 34: "Na", 35: "Abk",
  36: "Sf", 37: "Ag", 38: "Za", 39: "Mal",
  40: "Mt", 41: "Mk", 42: "Lk", 43: "J",
  44: "Sk", 45: "\u0158",
  46: "1K", 47: "2K",
  48: "Ga", 49: "Ef", 50: "Fp", 51: "Ko",
  52: "1Te", 53: "2Te",
  54: "1Tm", 55: "2Tm",
  56: "Tt", 57: "Fm",
  58: "\u017Dd", 59: "Jk",
  60: "1Pt", 61: "2Pt",
  62: "1J", 63: "2J", 64: "3J",
  65: "Ju", 66: "Zj",
};

/**
 * Format a Bible reference from structured data.
 * E.g. (60, 1, 17, 23) → "1Pt 1,17-23"
 *      (43, 3, 16, null) → "J 3,16"
 */
export function formatReference(
  bookNumber: number,
  chapter: number,
  verseStart: number | null,
  verseEnd: number | null
): string {
  const abbrev = BOOK_NUMBER_TO_ABBREV[bookNumber] ?? `#${bookNumber}`;
  if (verseStart === null) return `${abbrev} ${chapter}`;
  if (verseEnd === null || verseEnd === verseStart) {
    return `${abbrev} ${chapter},${verseStart}`;
  }
  return `${abbrev} ${chapter},${verseStart}-${verseEnd}`;
}

/** Book number \u2192 total chapters (for bounds checking) */
const BOOK_CHAPTER_COUNTS: Record<number, number> = {
  1: 50, 2: 40, 3: 27, 4: 36, 5: 34, 6: 24, 7: 21, 8: 4,
  9: 31, 10: 24, 11: 22, 12: 25, 13: 29, 14: 36,
  15: 10, 16: 13, 17: 10, 18: 42, 19: 150, 20: 31,
  21: 12, 22: 8, 23: 66, 24: 52, 25: 5, 26: 48, 27: 12,
  28: 14, 29: 4, 30: 9, 31: 1, 32: 4, 33: 7, 34: 3, 35: 3,
  36: 3, 37: 2, 38: 14, 39: 4,
  40: 28, 41: 16, 42: 24, 43: 21, 44: 28,
  45: 16, 46: 16, 47: 13, 48: 6, 49: 6, 50: 4, 51: 4,
  52: 5, 53: 3, 54: 6, 55: 4, 56: 3, 57: 1,
  58: 13, 59: 5, 60: 5, 61: 3, 62: 5, 63: 1, 64: 1,
  65: 1, 66: 22,
};

/** Book number \u2192 biblehub.com URL slug */
const BOOK_NUMBER_TO_BIBLEHUB: Record<number, string> = {
  1: "genesis", 2: "exodus", 3: "leviticus", 4: "numbers", 5: "deuteronomy",
  6: "joshua", 7: "judges", 8: "ruth", 9: "1_samuel", 10: "2_samuel",
  11: "1_kings", 12: "2_kings", 13: "1_chronicles", 14: "2_chronicles",
  15: "ezra", 16: "nehemiah", 17: "esther", 18: "job", 19: "psalms",
  20: "proverbs", 21: "ecclesiastes", 22: "songs", 23: "isaiah",
  24: "jeremiah", 25: "lamentations", 26: "ezekiel", 27: "daniel",
  28: "hosea", 29: "joel", 30: "amos", 31: "obadiah", 32: "jonah",
  33: "micah", 34: "nahum", 35: "habakkuk", 36: "zephaniah",
  37: "haggai", 38: "zechariah", 39: "malachi",
  40: "matthew", 41: "mark", 42: "luke", 43: "john", 44: "acts",
  45: "romans", 46: "1_corinthians", 47: "2_corinthians",
  48: "galatians", 49: "ephesians", 50: "philippians", 51: "colossians",
  52: "1_thessalonians", 53: "2_thessalonians",
  54: "1_timothy", 55: "2_timothy", 56: "titus", 57: "philemon",
  58: "hebrews", 59: "james", 60: "1_peter", 61: "2_peter",
  62: "1_john", 63: "2_john", 64: "3_john", 65: "jude", 66: "revelation",
};

/** Whether a book is Old Testament (Hebrew) or New Testament (Greek) */
export function isOldTestament(bookNumber: number): boolean {
  return bookNumber >= 1 && bookNumber <= 39;
}

/** Get biblehub.com interlinear URL for a chapter */
export function getBibleHubInterlinearUrl(bookNumber: number, chapter: number): string | null {
  const slug = BOOK_NUMBER_TO_BIBLEHUB[bookNumber];
  if (!slug) return null;
  return `https://biblehub.com/interlinear/${slug}/${chapter}.htm`;
}

/** Get biblehub.com commentary URL for a chapter */
export function getBibleHubCommentaryUrl(bookNumber: number, chapter: number): string | null {
  const slug = BOOK_NUMBER_TO_BIBLEHUB[bookNumber];
  if (!slug) return null;
  return `https://biblehub.com/commentaries/${slug}/${chapter}.htm`;
}

/** Get biblehub.com text URL for a chapter */
export function getBibleHubTextUrl(bookNumber: number, chapter: number): string | null {
  const slug = BOOK_NUMBER_TO_BIBLEHUB[bookNumber];
  if (!slug) return null;
  return `https://biblehub.com/${slug}/${chapter}.htm`;
}

/** Translation labels */
export const TRANSLATION_LABELS: Record<BibleTranslation, string> = {
  cep: "\u010CEP",
  bkr: "Kralick\u00E1",
  b21: "Bible 21",
  snc: "Slovo na cestu",
  wlc: "Hebrejsky (WLC)",
  textusreceptus: "\u0158ecky (TR)",
};

/** One contiguous run of verses within a chapter. */
export interface VerseSegment {
  start: number;
  end: number;
}

export interface ParsedReference {
  bookNumber: number;
  chapter: number;
  /** Envelope: first verse of the first segment (null = whole chapter). */
  verseStart: number | null;
  /** Envelope: last verse of the last segment. */
  verseEnd: number | null;
  /**
   * All contiguous verse runs. Lectionary pericopes are often discontinuous \u2014
   * "Mt 13,31-33.44-52" reads verses 31\u201333 AND 44\u201352 while skipping 34\u201343.
   * Empty array = whole chapter.
   */
  segments: VerseSegment[];
  /**
   * Where the reading goes on in a later chapter: "Iz 52,13-53,12" keeps
   * 52,13–end above and 53,1–12 here. Tools that work chapter by chapter go
   * through `readingChapters`; the first chapter alone is only half the text.
   */
  continuation: { chapter: number; segments: VerseSegment[] } | null;
}

/** End of a run that goes on to the last verse of the chapter, whatever it is. */
const CHAPTER_END = 999;

/**
 * Parse a Czech Bible reference into book number, chapter, and verse segments.
 * E.g. "Mk 4,1-20"            \u2192 segments [{1,20}]
 *      "Mt 13,31-33.44-52"    \u2192 segments [{31,33},{44,52}]
 *      "Sk 2,14a.36-41"       \u2192 segments [{14,14},{36,41}] (letter suffixes ignored)
 *      "Iz 52,13-53,12"       \u2192 segments [{13,end}], continuation 53 [{1,12}]
 *      "1Pt 4,12-14; 5,6-11"  \u2192 segments [{12,14}], continuation 5 [{6,11}]
 *      "\u017D 23"                   \u2192 segments [] (whole chapter)
 */
export function parseReferenceForApi(raw: string): ParsedReference | null {
  const ref = raw.trim();
  if (!ref) return null;

  // Handle numbered books, spaced or not: "1 Kor", "1K", "1. Jan"
  const numberedMatch = ref.match(/^([12345])\.?\s*(.+)$/i);
  let volume: number | null = null;
  let rest = ref;
  if (numberedMatch) {
    volume = parseInt(numberedMatch[1], 10);
    rest = numberedMatch[2];
  }

  // Extract book name and chapter:verse part
  const bookMatch = rest.match(
    /^([A-Z\u017D\u0158\u010C\u0160a-z\u017E\u0159\u010D\u0161\u016F\u00FA\u00FD\u00E1\u00E9\u00ED\u00F3\u010F\u0165\u0148\u011B]+\.?)\s*(.*)/i
  );
  if (!bookMatch) return null;

  const bookRaw = bookMatch[1].replace(/\.$/, "");
  const chapterVerse = bookMatch[2].trim();

  const bookNumber = lookupBook(volume, bookRaw);
  if (!bookNumber) return null;

  // Chapter, then everything after "," / ":" as the verse expression
  // ("4,1-20", "37, 12-14", "13, 31-33.44-52", "4,1", "4")
  const cvMatch = chapterVerse.match(/^(\d+)(?:[,:]\s*(.*))?/);
  if (!cvMatch) return null;

  const chapter = parseInt(cvMatch[1], 10);
  const verseExpr = cvMatch[2]?.trim() ?? "";

  // Split discontinuous runs on "." \u2014 each run is "N", "N-M", possibly with
  // half-verse letter suffixes ("14a", "36b-41"), which we drop: verse-level
  // granularity is all the chapter APIs can serve. Unparseable pieces are
  // skipped rather than failing the whole reference.
  const segments: VerseSegment[] = [];
  const nextSegments: VerseSegment[] = [];
  let current = segments;
  let nextChapter = chapter + 1;
  if (verseExpr) {
    for (const raw of verseExpr.split(/\.|(?=;)/)) {
      const afterSemicolon = raw.startsWith(";");
      let piece = raw.replace(/^;/, "").trim();
      // "13-5,1" runs into the next chapter, "; 5,6-11" starts in a later one.
      // Without the semicolon only the directly following chapter counts, so
      // "5-8, 10" stays a list of verses.
      const into = piece.match(/^(?:(\d+)[a-c]?\s*[-\u2013\u2014]\s*)?(\d+)\s*,\s*(\d.*)$/i);
      const intoChapter = into ? parseInt(into[2], 10) : 0;
      if (
        into &&
        current === segments &&
        (intoChapter === chapter + 1 || (afterSemicolon && !into[1] && intoChapter > chapter))
      ) {
        nextChapter = intoChapter;
        if (into[1]) segments.push({ start: parseInt(into[1], 10), end: CHAPTER_END });
        current = nextSegments;
        piece = into[1] ? `1-${into[3]}` : into[3];
      }
      const m = piece.match(/(\d+)[a-c]?(?:\s*[-\u2013\u2014]\s*(\d+)[a-c]?)?/i);
      if (!m) continue;
      const start = parseInt(m[1], 10);
      const end = m[2] ? parseInt(m[2], 10) : start;
      current.push({ start, end: Math.max(start, end) });
    }
    segments.sort((a, b) => a.start - b.start);
  }

  return {
    bookNumber,
    chapter,
    verseStart: segments.length ? segments[0].start : null,
    verseEnd: segments.length ? segments[segments.length - 1].end : null,
    segments,
    continuation: nextSegments.length ? { chapter: nextChapter, segments: nextSegments } : null,
  };
}

/**
 * The reading split by chapter, each piece a reference of its own: one for most
 * pericopes, two when the reading goes on in a later chapter.
 */
export function readingChapters(parsed: ParsedReference): ParsedReference[] {
  const { continuation } = parsed;
  const first = { ...parsed, continuation: null };
  if (!continuation) return [first];
  const { chapter, segments } = continuation;
  return [
    first,
    {
      ...first,
      chapter,
      segments,
      verseStart: segments[0].start,
      verseEnd: segments[segments.length - 1].end,
    },
  ];
}

/**
 * Does a verse number fall inside the parsed reference?
 * Whole-chapter references (no segments) match every verse.
 */
export function verseInReference(verse: number, parsed: ParsedReference): boolean {
  if (parsed.segments.length === 0) return true;
  return parsed.segments.some((s) => verse >= s.start && verse <= s.end);
}

/**
 * A verse that covers several (a psalm title counted into verse 1) belongs to
 * the first of them the reading contains. "Ž 51,3-14" skips the title but still
 * needs the words filed under it.
 */
export function anchorToReference(v: BibleVerse, parsed: ParsedReference): BibleVerse {
  if (!v.verseThrough || verseInReference(v.verse, parsed)) return v;
  for (let n = v.verse + 1; n <= v.verseThrough; n++) {
    if (verseInReference(n, parsed)) return { ...v, verse: n };
  }
  return v;
}

/**
 * Get total chapter count for a book.
 */
export function getChapterCount(bookNumber: number): number {
  return BOOK_CHAPTER_COUNTS[bookNumber] || 1;
}

/**
 * Fetch a single chapter, numbered the way ČEP numbers it — the lectionary and
 * the preacher's own text both follow ČEP. Returns null on error (graceful
 * fallback).
 */
export async function fetchChapter(
  bookNumber: number,
  chapter: number,
  translation: BibleTranslation = "cep"
): Promise<BibleChapter | null> {
  return translation === "bkr"
    ? fetchKralickaChapter(bookNumber, chapter)
    : fetchGetBibleChapter(bookNumber, chapter, translation);
}

/**
 * A Kralická chapter renumbered to match ČEP. Where the two break chapters
 * differently, the verses come from the neighbouring Kralická chapter too.
 */
async function fetchKralickaChapter(
  bookNumber: number,
  chapter: number
): Promise<BibleChapter | null> {
  const runs = KRALICKA_RUNS.filter((r) => r[0] === bookNumber);
  const sources = new Set(runs.filter((r) => r[4] === chapter).map((r) => r[1]));
  if (!KRALICKA_ABSENT_CHAPTERS.has(`${bookNumber}:${chapter}`)) sources.add(chapter);

  const fetched = await Promise.all(
    [...sources].sort((a, b) => a - b).map((c) => fetchGetBibleChapter(bookNumber, c, "bkr"))
  );

  const byVerse = new Map<number, BibleVerse>();
  for (const source of fetched) {
    // Half a chapter would look like verses missing from the translation.
    if (!source) return null;
    for (const v of source.verses) {
      const run = runs.find((r) => r[1] === source.chapter && v.verse >= r[2] && v.verse <= r[3]);
      if ((run ? run[4] : source.chapter) !== chapter) continue;
      const verse = run ? run[5] + (v.verse - run[2]) : v.verse;
      const joined = byVerse.get(verse);
      byVerse.set(verse, {
        chapter,
        verse,
        verseThrough: run?.[6],
        name: v.name,
        text: joined ? `${joined.text.trim()} ${v.text}` : v.text,
      });
    }
  }

  const verses = [...byVerse.values()].sort((a, b) => a.verse - b.verse);
  return { bookNumber, chapter, verses, translation: "bkr" };
}

async function fetchGetBibleChapter(
  bookNumber: number,
  chapter: number,
  translation: BibleTranslation
): Promise<BibleChapter | null> {
  const maxChapters = getChapterCount(bookNumber);
  if (chapter < 1 || chapter > maxChapters) return null;

  try {
    const url = `https://api.getbible.net/v2/${translation}/${bookNumber}/${chapter}.json`;
    const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });

    if (!response.ok) return null;

    const data = await response.json();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const verses: BibleVerse[] = Object.values(data.verses).map((v: any) => ({
      chapter: v.chapter as number,
      verse: v.verse as number,
      name: v.name as string,
      text: v.text as string,
    }));

    if (isPlaceholderChapter(verses)) return null;

    return { bookNumber, chapter, verses, translation };
  } catch {
    return null;
  }
}

/**
 * Fetch context: previous chapter + current chapter + next chapter.
 * Returns all three (any may be null if at book boundaries).
 */
export async function fetchContext(
  bookNumber: number,
  chapter: number,
  translation: BibleTranslation = "cep"
): Promise<{
  prev: BibleChapter | null;
  current: BibleChapter | null;
  next: BibleChapter | null;
}> {
  const [prev, current, next] = await Promise.all([
    fetchChapter(bookNumber, chapter - 1, translation),
    fetchChapter(bookNumber, chapter, translation),
    fetchChapter(bookNumber, chapter + 1, translation),
  ]);

  return { prev, current, next };
}

/**
 * True when every verse carries the same text — a notice served in place of
 * scripture. Bolls.life did exactly that with ČSP once its publisher withdrew
 * permission: HTTP 200, the right verse numbers, and a protest in each of them.
 */
function isPlaceholderChapter(verses: BibleVerse[]): boolean {
  return verses.length > 1 && verses.every((v) => v.text === verses[0].text);
}

/** USFM book codes in canonical order — how HelloAO addresses books. */
const USFM_CODES = [
  "GEN", "EXO", "LEV", "NUM", "DEU", "JOS", "JDG", "RUT", "1SA", "2SA", "1KI", "2KI",
  "1CH", "2CH", "EZR", "NEH", "EST", "JOB", "PSA", "PRO", "ECC", "SNG", "ISA", "JER",
  "LAM", "EZK", "DAN", "HOS", "JOL", "AMO", "OBA", "JON", "MIC", "NAM", "HAB", "ZEP",
  "HAG", "ZEC", "MAL", "MAT", "MRK", "LUK", "JHN", "ACT", "ROM", "1CO", "2CO", "GAL",
  "EPH", "PHP", "COL", "1TH", "2TH", "1TI", "2TI", "TIT", "PHM", "HEB", "JAS", "1PE",
  "2PE", "1JN", "2JN", "3JN", "JUD", "REV",
];

const HELLOAO_IDS = {
  b21: "ces_bible",
  snc: "ces_bib",
  // Not `hbo_wlc`: that edition drops the qere (Is 9,2 "to him" for "not") and
  // leaks markup into a few verses. This one keeps both, as "*ketiv (qere)".
  wlc: "HBOMAS",
  textusreceptus: "grc_gtr",
} as const;

/**
 * Fetch a chapter from bible.helloao.org: Bible 21, Slovo na cestu (New
 * Testament only), and the original languages — the Masoretic Text for Hebrew,
 * Textus Receptus for Greek. A verse arrives as plain strings mixed with poetry lines,
 * line breaks and footnote markers; only the pieces carrying text are kept.
 */
export async function fetchChapterHelloAo(
  bookNumber: number,
  chapter: number,
  translation: keyof typeof HELLOAO_IDS,
): Promise<BibleChapter | null> {
  const maxChapters = getChapterCount(bookNumber);
  if (chapter < 1 || chapter > maxChapters) return null;

  try {
    const url = `https://bible.helloao.org/api/${HELLOAO_IDS[translation]}/${USFM_CODES[bookNumber - 1]}/${chapter}.json`;
    const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });

    if (!response.ok) return null;

    const data = await response.json();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const verses: BibleVerse[] = (data.chapter.content as any[])
      .filter((item) => item.type === "verse")
      .map((v) => ({
        chapter,
        verse: v.number as number,
        name: `${bookNumber} ${chapter}:${v.number}`,
        text: (v.content as (string | { text?: string })[])
          .map((part) => (typeof part === "string" ? part : part.text ?? ""))
          .filter(Boolean)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim(),
      }));

    if (isPlaceholderChapter(verses)) return null;

    return { bookNumber, chapter, verses, translation };
  } catch {
    return null;
  }
}
