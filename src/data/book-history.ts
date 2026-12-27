/**
 * The story behind a biblical book, shown in the Kontext tool above the outline.
 *
 * Every entry has to name its sources, and anything scholars disagree on goes
 * to `disputed` rather than being stated as fact. Books without an entry fall
 * back to the short facts in bible-books.ts.
 */
export interface BookHistory {
  /** Two to four plain sentences: what was happening. */
  lead: string;
  timeline: { when: string; what: string; ref: string; turningPoint?: boolean }[];
  speaker: string;
  audience: string;
  /** How the book came to be, one paragraph per item. */
  origin: string[];
  disputed: string;
  sources: string[];
}

const BOOK_HISTORY: Record<string, BookHistory> = {
  jeremiah: {
    lead: "Jeremjáš mluvil v Jeruzalémě asi čtyřicet let. Varoval, že přijde Babylón, a téměř nikdo ho neposlouchal. Zažil obléhání i pád města. Právě v téhle knize přitom stojí slova o návratu domů a o nové smlouvě.",
    timeline: [
      { when: "asi 627", what: "Povolání proroka za krále Jóšijáše", ref: "Jr 1,2" },
      { when: "605", what: "Báruk zapisuje první svitek, král ho později spálí", ref: "Jr 36" },
      { when: "597", what: "První lidé odvedeni do Babylóna", ref: "Jr 29,1-2" },
      { when: "587/586", what: "Pád Jeruzaléma", ref: "Jr 39", turningPoint: true },
      { when: "potom", what: "Přeživší berou Jeremjáše s sebou do Egypta", ref: "Jr 43,5-7" },
    ],
    speaker: "Jeremjáš, z kněžské rodiny v Anatótu. Zapisoval Báruk.",
    audience: "Lidem v Judsku a Jeruzalémě, později i odvedeným do Babylóna.",
    origin: [
      "Když král Jójakím první svitek spálil, Jeremjáš nadiktoval druhý. „Bylo k nim přidáno ještě mnoho podobných slov“ (Jr 36,32). Kniha tedy rostla už za jeho života.",
      "Po něm ji doplňovali a řadili další. Která slova jsou přímo jeho, nejde vždy určit. Příběhy v knize nejdou po sobě podle času.",
      "Starý řecký překlad je asi o osminu kratší a kapitoly řadí jinak. Kniha zřejmě kolovala ve dvou podobách.",
    ],
    disputed: "Začátek působení (627, nebo 626), rok pádu Jeruzaléma (587, nebo 586) a doba, kdy kniha dostala dnešní podobu. Letopočty jsou před Kristem.",
    sources: [
      "Jr 1; 25; 29; 36; 39; 43 (ČEP)",
      "Asbury Bible Commentary, 1992, Jeremiah: Structure, Authorship, and Date",
      "M. D. Coogan, A Brief Introduction to the Old Testament, 2008, s. 299–303 (členění knihy; citováno podle Wikipedie, Book of Jeremiah)",
      "Wikipedie: Jeremiah; Siege of Jerusalem (587 BC) (letopočty)",
    ],
  },
};

export function getBookHistory(bookId: string): BookHistory | null {
  return BOOK_HISTORY[bookId] ?? null;
}
