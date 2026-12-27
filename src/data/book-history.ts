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
  /** `ref` is a Bible reference, or the outside source of the date. */
  timeline: { when: string; what: string; ref: string; turningPoint?: boolean }[];
  /** "Kdo mluví" unless the book is written or narrated by someone. */
  speakerLabel?: string;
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
  exodus: {
    lead: "Izrael otročí v Egyptě a Bůh slyší jeho křik. Vyvede ho přes moře na poušť a na Sínaji s ním uzavře smlouvu. K tomuhle příběhu se Izrael vrací pokaždé, když chce říct, kdo je a kdo je jeho Bůh.",
    timeline: [
      { when: "asi 13. století", what: "Sem se odchod z Egypta klade nejčastěji", ref: "Ex 12,37" },
      { when: "kolem 1207", what: "Egyptský nápis zmiňuje Izrael v Kenaanu", ref: "Merneptahova stéla" },
      { when: "6. století", what: "Babylónské zajetí. Ze starších vyprávění vzniká kniha", ref: "podle většiny badatelů", turningPoint: true },
      { when: "5. století", what: "Kniha dostává konečnou podobu", ref: "podle většiny badatelů" },
    ],
    speakerLabel: "Kdo vypráví",
    speaker: "Vypravěč se nejmenuje. Tradice knihu připisuje Mojžíšovi.",
    audience: "Izraeli. Konečná podoba mluví k lidem, kteří zažili zajetí a návrat.",
    origin: [
      "Kniha spojuje vyprávění, písně a zákony různého stáří. O Mojžíšovi sama říká, že část slov zapsal (Ex 24,4). Že by napsal celou knihu, v ní nestojí.",
      "Většina badatelů má za to, že vznikala postupně a hlavní podobu dostala až v babylónském zajetí a po něm.",
      "Přímý doklad o odchodu z Egypta se mimo Bibli nenašel. Většina badatelů přesto počítá s historickým jádrem, třeba s menší skupinou, která z Egypta opravdu odešla.",
    ],
    disputed: "Kdy se odchod stal a kolik lidí odešlo. Faraóna Bible nejmenuje. Navrhuje se i 16. nebo 12. století, údaj v 1. Královské 6,1 vede do 15. století. Sporné je také, co v knize pochází od Mojžíše. Letopočty jsou před Kristem.",
    sources: [
      "Ex 1,11; 12,37-41; 24,4; 1Kr 6,1 (ČEP)",
      "Asbury Bible Commentary, 1992, Exodus: Author, Date, and Composition",
      "Wikipedie: Book of Exodus; The Exodus (cituje mj. A. Fausta, 2015, a L. L. Grabbeho, 2014)",
    ],
  },
  ephesians: {
    lead: "Dopis mluví k lidem, kteří dřív k Božímu lidu nepatřili a teď v něm mají domov. Připomíná jim, co všechno dostali: milost, mír, místo v jedné rodině. A pak se ptá, jak podle toho žít.",
    timeline: [
      { when: "50. léta", what: "Pavel delší dobu působí v Efezu", ref: "Sk 19" },
      { when: "kolem 62", what: "Pavel je vězněm v Římě. Podle tradice píše odtud", ref: "Ef 3,1; Sk 28,30" },
      { when: "70–100", what: "Sem dopis kladou badatelé, kteří ho připisují Pavlovu pokračovateli", ref: "sporné" },
    ],
    speakerLabel: "Kdo píše",
    speaker: "Podle úvodu Pavel z vězení. Mnozí dopis připisují jeho pokračovateli.",
    audience: "Křesťanům z pohanů, nejspíš ve více sborech Malé Asie.",
    origin: [
      "V nejlepších starých rukopisech úvod Efez nezmiňuje, proto ho v prvním verši nemá ani ČEP. Dopis také nikoho ve sboru nezdraví jménem. Zřejmě tedy koloval po více sborech.",
      "Skoro polovina veršů má obdobu v dopise Koloským. V obou dopisech přináší zprávy Tychikus (Ef 6,21; Ko 4,7).",
    ],
    disputed: "Zda dopis napsal Pavel. Pro mluví úvod a stará tradice, proti slovník, stavba vět a jiný pohled na konec věků. Badatelé jsou rozdělení. Podle toho se liší i rok: kolem 62, nebo 70 až 100.",
    sources: [
      "Ef 1,1; 2,11; 3,1; 6,20-21 (ČEP)",
      "Asbury Bible Commentary, 1992, Ephesians: The Author; The Occasion; The Date",
      "Wikipedie: Epistle to the Ephesians (cituje mj. R. E. Browna, 1984, a H. W. Hoehnera, 2002)",
    ],
  },
  philippians: {
    lead: "Pavel je ve vězení a neví, jestli vyjde živý. Přesto píše dopis plný radosti. Filipští mu poslali pomoc a on jim děkuje. Zároveň je prosí, aby drželi při sobě.",
    timeline: [
      { when: "kolem 50", what: "Pavel přichází do Filip a skončí tu ve vězení", ref: "Sk 16,12-40" },
      { when: "potom", what: "Filipští mu opakovaně posílají pomoc", ref: "Fp 4,15-16" },
      { when: "asi 52–62", what: "Pavel je znovu ve vězení a píše dopis", ref: "Fp 1,13", turningPoint: true },
      { when: "potom", what: "Uzdravený Epafroditos se vrací domů", ref: "Fp 2,25-30" },
    ],
    speakerLabel: "Kdo píše",
    speaker: "Pavel. V pozdravu je s ním uvedený i Timoteus.",
    audience: "Sboru ve Filipech v Makedonii, kde Pavel sám začínal.",
    origin: [
      "Kde byl Pavel vězněn, dopis neříká. Nejčastěji se uvažuje o Římě (kolem 61–62), ale také o Efezu (52–55) nebo Césareji (57–59).",
      "Na začátku třetí kapitoly se tón náhle změní. Mnozí proto soudí, že se tu spojily až tři Pavlovy dopisy.",
      "Slova o Kristu, který se ponížil (Fp 2,6-11), jsou možná starší než dopis sám. Mohla to být báseň, píseň nebo vyznání víry prvních křesťanů.",
    ],
    disputed: "Místo vězení, a tím i rok. Také to, zda jde o jeden dopis, nebo o několik spojených dohromady. Že píše Pavel, vážně zpochybňované není.",
    sources: [
      "Fp 1,1-26; 2,25-30; 4,10-18; Sk 16 (ČEP)",
      "Asbury Bible Commentary, 1992, Philippians: Authorship; Date and Origin",
      "Wikipedie: Epistle to the Philippians (k dělení dopisu cituje P. Sellewa, Harvard Theological Review 87, 1994, s. 17–28)",
    ],
  },
  hebrews: {
    lead: "Říká se tomu dopis, ale zní to jako kázání. Mluví k lidem, kteří kvůli víře už něco vytrpěli a docházejí jim síly. Někteří přestali chodit do shromáždění. Autor jim ukazuje Ježíše, který lidem rozumí, a prosí je, ať to nevzdávají.",
    timeline: [
      { when: "kdysi", what: "Posluchači uvěřili a zažili urážky, vězení i ztrátu majetku", ref: "Žd 10,32-34" },
      { when: "teď", what: "Jsou unavení, někteří se přestali scházet", ref: "Žd 10,25; 12,12", turningPoint: true },
      { when: "kolem 96", what: "Text už cituje Klement v Římě", ref: "1. list Klementův" },
    ],
    speakerLabel: "Kdo píše",
    speaker: "Neznáme ho. Je vzdělaný, píše řecky a výborně zná Starý zákon.",
    audience: "Nejspíš křesťanům ze židovství. Často se uvažuje o Římě.",
    origin: [
      "Chybí úvodní pozdrav, jaký dopisy mívají. Autor sám svůj text nazývá „slovo napomenutí“ (Žd 13,22). Mnozí proto soudí, že vznikl jako kázání a pozdravy na konci přibyly později.",
      "Výklad a povzbuzení se tu střídají. Autor chvíli mluví o Kristu a hned nato o tom, co to znamená pro posluchače.",
      "Text se dlouho připisoval Pavlovi, ale autor se nikde nejmenuje a pochyboval o tom už starověk. Navrhoval se třeba Barnabáš, Apollos nebo Priscilla.",
    ],
    disputed: "Kdo ho napsal, komu a kdy. Jedni ho kladou před rok 70, protože o obětech mluví, jako by ještě probíhaly. Jiní až do let 70 až 100. Pozdrav bratří z Itálie (Žd 13,24) může znamenat, že text do Itálie míří, nebo že odtud přichází.",
    sources: [
      "Žd 10,25-34; 12,12; 13,22-24 (ČEP)",
      "Asbury Bible Commentary, 1992, Hebrews: Occasion; Author",
      "Wikipedie: Epistle to the Hebrews (k pozdější dataci cituje H. W. Attridge, 1989)",
    ],
  },
};

export function getBookHistory(bookId: string): BookHistory | null {
  return BOOK_HISTORY[bookId] ?? null;
}
