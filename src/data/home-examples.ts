import type { CategoryId } from "./annotation-categories";

export interface HomeExample {
  category: CategoryId;
  /** Words exactly as they stand in the ČEP text the home page shows. */
  quote: string;
  note: string;
}

/**
 * What a note can look like, for the reading shown on the home page. Keyed by
 * lectionary Sunday; every note is approved by Eva before it is added here.
 * A Sunday without examples shows the four kinds of note instead.
 */
export const homeExamples: Record<string, HomeExample[]> = {
  // 2. neděle po Vánocích, J 1,10-18
  b10: [
    { category: "tension", quote: "svět skrze něj povstal, ale svět ho nepoznal", note: "Kde ho přehlížím já?" },
    {
      category: "question",
      quote: "jeho vlastní ho nepřijali",
      note: "Kdo jsou dnes „jeho vlastní“? Nejsme to my v lavicích?",
    },
  ],
};
