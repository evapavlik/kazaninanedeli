import type { LectionaryReading } from "@/data/lectionary";
import { fetchChapter, parseReferenceForApi, verseInReference } from "@/lib/getbible";

/**
 * ČEP text for a lectionary reading, filtered by the parsed reference so a
 * discontinuous pericope ("Ez 18,1.29-32") stays exact. Null when the chapter
 * couldn't be fetched.
 *
 * Shared by the reading panel and the home page: marks are stored as offsets
 * into this text, so both have to build it the same way.
 */
export async function fetchLectionaryText(lect: LectionaryReading): Promise<string | null> {
  const chapter = await fetchChapter(lect.bookNumber, lect.chapter, "cep");
  if (!chapter) return null;
  const parsed = parseReferenceForApi(lect.reference);
  const verses = chapter.verses.filter((v) => {
    if (parsed && parsed.segments.length > 0) return verseInReference(v.verse, parsed);
    if (v.verse < lect.verseStart) return false;
    if (lect.verseEnd !== null && v.verse > lect.verseEnd) return false;
    return true;
  });
  return verses.map((v) => v.text).join(" ");
}
