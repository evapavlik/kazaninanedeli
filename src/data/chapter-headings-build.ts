import type { ChapterHeadings } from "./chapter-headings";

/** Section as [title, first verse, last verse]. */
export type SectionRow = [title: string, startVerse: number, endVerse: number];

/** Compact way to write an outline: chapter number → its sections in order. */
export function buildChapters(rowsByChapter: Record<number, SectionRow[]>): ChapterHeadings[] {
  return Object.entries(rowsByChapter).map(([chapter, rows]) => ({
    chapter: Number(chapter),
    sections: rows.map(([title, startVerse, endVerse]) => ({ title, startVerse, endVerse })),
  }));
}
