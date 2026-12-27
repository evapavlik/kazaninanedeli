import type { LectionaryReading } from "@/data/lectionary";
import { fetchChapter, parseReferenceForApi, verseInReference } from "@/lib/getbible";

/**
 * ČEP text for a lectionary reading, filtered by the parsed reference so a
 * discontinuous pericope ("Ez 18,1.29-32") stays exact and one that runs into
 * the next chapter ("Iz 52,13-53,12") stays whole. Null when a chapter
 * couldn't be fetched.
 *
 * Shared by the reading panel and the home page: marks are stored as offsets
 * into this text, so both have to build it the same way.
 */
export async function fetchLectionaryText(lect: LectionaryReading): Promise<string | null> {
  const parsed = parseReferenceForApi(lect.reference);
  const next = parsed?.continuation ?? null;
  const [chapter, nextChapter] = await Promise.all([
    fetchChapter(lect.bookNumber, lect.chapter, "cep"),
    next ? fetchChapter(lect.bookNumber, next.chapter, "cep") : null,
  ]);
  if (!chapter || (next && !nextChapter)) return null;
  const verses = chapter.verses.filter((v) => {
    if (parsed && parsed.segments.length > 0) return verseInReference(v.verse, parsed);
    if (v.verse < lect.verseStart) return false;
    if (lect.verseEnd !== null && v.verse > lect.verseEnd) return false;
    return true;
  });
  if (next && nextChapter) {
    verses.push(
      ...nextChapter.verses.filter((v) =>
        next.segments.some((s) => v.verse >= s.start && v.verse <= s.end)
      )
    );
  }
  return verses.map((v) => v.text).join(" ");
}
