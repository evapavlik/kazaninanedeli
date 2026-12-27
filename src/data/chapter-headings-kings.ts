import type { BookHeadings } from "./chapter-headings";
import { buildChapters } from "./chapter-headings-build";

/** Sections were divided from the ČEP text itself; the titles are our own. */
export const FIRST_KINGS_HEADINGS: BookHeadings = {
  bookId: "1kings",
  bookName: "1. Královská",
  bookStructure: [
    {
      title: "Boj o Davidův trůn",
      chapters: "1–2",
      description: "Starý David, spor synů, Šalomoun králem",
      note: "David umírá a kolem trůnu se rozehraje boj o moc. Na papíře vítězí Boží zaslíbení, ale cesta k němu vede přes intriky a krev. Kniha to nezakrývá.",
    },
    {
      title: "Šalomounova sláva a pád",
      chapters: "3–11",
      description: "Moudrost, stavba chrámu, cizí bohové",
      note: "Šalomoun prosí o moudrost, staví chrám a modlí se v něm krásnou modlitbu. Pak se jeho srdce pomalu odvrátí. Kniha ho obdivuje i soudí.",
    },
    {
      title: "Rozdělené království",
      chapters: "12–16",
      description: "Rozkol, býčci v Bét-elu, jeden král za druhým",
      note: "Nový král neposlechne prosbu o úlevu a země se rozpadne na Izrael a Judu. Králové se rychle střídají. Vypravěč u každého sleduje hlavně to, jestli zůstal věrný Hospodinu.",
    },
    {
      title: "Prorok Elijáš",
      chapters: "17–19",
      description: "Sucho, vdova v Sareptě, Karmel, Choréb",
      note: "Do příběhu králů vstoupí prorok. Nejdřív ho živí chudá vdova, potom na Karmelu zvítězí, a hned nato chce na poušti umřít. Bůh ho nechá spát a najíst se. Pak s ním mluví jinak, než by čekal.",
    },
    {
      title: "Král Achab a jeho konec",
      chapters: "20–22",
      description: "Války, Nábotova vinice, prorok Míkajáš",
      note: "Achab vyhrává bitvy, ale kvůli vinici, po které zatoužil, zemře nevinný soused. Proroci mu říkají pravdu a on ji nechce slyšet.",
    },
  ],
  chapters: buildChapters({
    1: [["Starý král David", 1, 4], ["Adónijáš chce být králem", 5, 10], ["Nátan a Bat-šeba zasáhnou", 11, 27], ["Šalomoun je pomazán", 28, 53]],
    2: [["Davidova poslední slova", 1, 12], ["Šalomoun si upevní moc", 13, 46]],
    3: [["Prosba o moudré srdce", 1, 15], ["Dvě matky a jedno dítě", 16, 28]],
    4: [["Šalomounovi správci", 1, 20]],
    5: [["Mír a hojnost", 1, 8], ["Šalomounova moudrost", 9, 14], ["Příprava na stavbu chrámu", 15, 32]],
    6: [["Stavba chrámu", 1, 10], ["Boží slib", 11, 13], ["Vnitřek chrámu", 14, 38]],
    7: [["Královský palác", 1, 12], ["Vybavení chrámu", 13, 51]],
    8: [["Schrána v chrámu", 1, 21], ["Šalomounova modlitba", 22, 53], ["Požehnání a slavnost", 54, 66]],
    9: [["Bůh odpovídá a varuje", 1, 9], ["Města, práce a lodě", 10, 28]],
    10: [["Královna ze Sáby", 1, 13], ["Šalomounovo bohatství", 14, 29]],
    11: [["Srdce, které se odvrátilo", 1, 13], ["Šalomounovi protivníci", 14, 25], ["Roztržený plášť", 26, 43]],
    12: [["Rozpad království", 1, 24], ["Dva býčci", 25, 33]],
    13: [["Muž Boží u oltáře", 1, 10], ["Starý prorok a lev", 11, 34]],
    14: [["Konec Jarobeámova domu", 1, 20], ["Rechabeám v Judsku", 21, 31]],
    15: [["Judští králové Abijám a Ása", 1, 24], ["Izraelští králové Nádab a Baeša", 25, 34]],
    16: [["Převraty v Izraeli", 1, 22], ["Omrí a Achab", 23, 34]],
    17: [["Elijáš a havrani", 1, 7], ["Vdova v Sareptě", 8, 16], ["Syn vdovy ožije", 17, 24]],
    18: [["Setkání s Achabem", 1, 19], ["Oheň na Karmelu", 20, 40], ["Konečně déšť", 41, 46]],
    19: [["Elijáš už nemůže", 1, 8], ["Setkání na Chorébu", 9, 18], ["Elíša jde za ním", 19, 21]],
    20: [["Vítězství nad Aramejci", 1, 34], ["Prorok soudí krále", 35, 43]],
    21: [["Nábotova vinice", 1, 16], ["Elijáš a Achabova lítost", 17, 29]],
    22: [["Míkajáš říká pravdu", 1, 28], ["Achabova smrt", 29, 40], ["Jóšafat a Achazjáš", 41, 54]],
  }),
};
