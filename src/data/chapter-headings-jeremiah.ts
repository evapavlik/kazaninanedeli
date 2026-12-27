import type { BookHeadings, ChapterHeadings, SectionHeading } from "./chapter-headings";

/** Section as [title, first verse, last verse]. */
type Row = [title: string, start: number, end: number];

/**
 * Sections were divided from the ČEP text itself; the titles are our own.
 */
const CHAPTERS: Record<number, Row[]> = {
  1: [["Kdo byl Jeremjáš", 1, 3], ["Povolání: „Jsem přece chlapec“", 4, 10], ["Dvě vidění", 11, 16], ["„Jen se jich neděs“", 17, 19]],
  2: [["Láska z mládí", 1, 3], ["Opuštěný zdroj živé vody", 4, 13], ["Kam vede odchod od Boha", 14, 19], ["Izrael běhá za jinými bohy", 20, 37]],
  3: [["Nevěrná žena", 1, 5], ["Dvě sestry: Izrael a Juda", 6, 13], ["„Navraťte se, odpadlí synové“", 14, 18], ["Pláč a vyznání lidu", 19, 25]],
  4: [["Výzva k návratu", 1, 4], ["Nepřítel přichází od severu", 5, 18], ["Prorokova úzkost", 19, 22], ["Země pustá a prázdná", 23, 31]],
  5: [["Najde se v Jeruzalémě jediný spravedlivý?", 1, 6], ["Proč přichází trest", 7, 19], ["Lid, který má oči, a nevidí", 20, 31]],
  6: [["Jeruzalém v obležení", 1, 8], ["Nikdo neposlouchá", 9, 15], ["Dávné stezky", 16, 21], ["Nepřítel ze severu", 22, 26], ["Prorok zkouší svůj lid jako kov", 27, 30]],
  7: [["Řeč v chrámové bráně", 1, 15], ["Marná přímluva", 16, 20], ["Poslušnost víc než oběti", 21, 28], ["Údolí syna Hinómova", 29, 34]],
  8: [["Rozmetané kosti", 1, 3], ["Lid, který se nechce vrátit", 4, 12], ["Nečekaná zkáza", 13, 17], ["Prorokův pláč nad lidem", 18, 23]],
  9: [["Země plná lži", 1, 8], ["Nářek nad zpustošenou zemí", 9, 21], ["Čím se chlubit", 22, 23], ["Neobřezané srdce", 24, 25]],
  10: [["Modly a živý Bůh", 1, 16], ["Odchod do vyhnanství", 17, 22], ["Prorokova modlitba", 23, 25]],
  11: [["Porušená smlouva", 1, 14], ["Vylámaná oliva", 15, 17], ["Beránek vedený na porážku", 18, 23]],
  12: [["Proč se svévolníkům daří?", 1, 6], ["Boží nářek nad vlastním domem", 7, 13], ["Naděje i pro sousední národy", 14, 17]],
  13: [["Zkažený lněný pás", 1, 11], ["Rozbité džbány", 12, 14], ["Dokud je čas", 15, 27]],
  14: [["Sucho", 1, 6], ["Prosba v soužení", 7, 9], ["Proroci, které Bůh neposlal", 10, 18], ["Vyznání a prosba lidu", 19, 22]],
  15: [["Ani Mojžíš by nic nezmohl", 1, 9], ["„Běda mi, matko má“", 10, 14], ["Prorokova stížnost a Boží odpověď", 15, 21]],
  16: [["Prorok bez rodiny", 1, 13], ["Nový odchod domů", 14, 15], ["Nic nezůstane skryto", 16, 18], ["Národy poznají Hospodina", 19, 21]],
  17: [["Hřích vyrytý do srdce", 1, 4], ["Jalovec v pustině a strom u vody", 5, 11], ["„Uzdrav mě, Hospodine“", 12, 18], ["Den odpočinku", 19, 27]],
  18: [["V hrnčířově domě", 1, 12], ["Zapomenutý Hospodin", 13, 17], ["Úklady proti prorokovi", 18, 23]],
  19: [["Rozbitá nádoba", 1, 13], ["Slovo v chrámovém nádvoří", 14, 15]],
  20: [["Jeremjáš v kládě", 1, 6], ["Slovo jako oheň v kostech", 7, 13], ["„Proklet buď den, v němž jsem se narodil“", 14, 18]],
  21: [["Král se ptá, jak to dopadne", 1, 7], ["Cesta života a cesta smrti", 8, 10], ["Slovo královskému domu", 11, 14]],
  22: [["Uplatňujte právo a spravedlnost", 1, 9], ["Král, který se nevrátí", 10, 12], ["Palác postavený na bezpráví", 13, 19], ["Nářek nad Jeruzalémem", 20, 23], ["Konec krále Konjáše", 24, 30]],
  23: [["Pastýři, kteří rozptýlili stádo", 1, 4], ["Spravedlivý výhonek Davidův", 5, 8], ["Proti falešným prorokům", 9, 22], ["Bůh blízký i daleký, slovo jako oheň", 23, 32], ["Zneužívané slovo „výnos“", 33, 40]],
  24: [["Dva koše fíků", 1, 10]],
  25: [["Dvacet tři let marných výzev", 1, 14], ["Číše pro národy", 15, 29], ["Soud nad celou zemí", 30, 38]],
  26: [["Řeč v chrámu", 1, 6], ["Soud s Jeremjášem", 7, 19], ["Prorok Úrijáš zaplatil životem", 20, 24]],
  27: [["Jho na šíji", 1, 11], ["Výzva králi, kněžím a lidu", 12, 22]],
  28: [["Chananjáš slibuje rychlý návrat", 1, 4], ["Jeremjášova odpověď", 5, 9], ["Zlomené jařmo", 10, 17]],
  29: [["Dopis do Babylóna", 1, 14], ["Falešní proroci mezi odvedenými", 15, 23], ["Spor se Šemajášem", 24, 32]],
  30: [["„Napiš si do knihy všechna slova“", 1, 3], ["Čas soužení a záchrana", 4, 11], ["Rána, kterou Bůh zahojí", 12, 17], ["Město znovu vystavěné", 18, 24]],
  31: [["Odvěká láska", 1, 6], ["Návrat ze země severní", 7, 14], ["Ráchelin pláč a Boží slitování", 15, 22], ["Znovu osetá země", 23, 30], ["Nová smlouva", 31, 34], ["Slib pevný jako řád nebe", 35, 37], ["Jeruzalém znovu vystavěný", 38, 40]],
  32: [["Koupě pole v obleženém městě", 1, 15], ["Jeremjášova modlitba", 16, 25], ["Hospodinova odpověď", 26, 44]],
  33: [["Uzdravení města", 1, 9], ["Znovu zazní hlas radosti", 10, 13], ["Spravedlivý výhonek Davidův", 14, 18], ["Smlouva pevná jako den a noc", 19, 26]],
  34: [["Slovo králi Sidkijášovi", 1, 7], ["Propuštění a znovu zotročení", 8, 22]],
  35: [["Věrnost Rekábejců", 1, 11], ["Příklad pro Judsko", 12, 19]],
  36: [["Báruk zapisuje svitek", 1, 8], ["Čtení v chrámu a před velmoži", 9, 19], ["Král svitek spálí", 20, 26], ["Druhý svitek", 27, 32]],
  37: [["Král žádá o přímluvu", 1, 10], ["Jeremjáš zatčen", 11, 16], ["Tajný rozhovor s králem", 17, 21]],
  38: [["V cisterně", 1, 6], ["Ebedmelek Jeremjáše zachrání", 7, 13], ["Poslední rozhovor s králem", 14, 28]],
  39: [["Pád Jeruzaléma", 1, 10], ["Jeremjáš propuštěn", 11, 14], ["Slib Ebedmelekovi", 15, 18]],
  40: [["Jeremjáš zůstává v zemi", 1, 6], ["Gedaljáš správcem země", 7, 12], ["Varování před vraždou", 13, 16]],
  41: [["Vražda Gedaljáše", 1, 10], ["Záchrana zajatých", 11, 18]],
  42: [["Lid žádá o radu", 1, 6], ["Výzva zůstat v zemi", 7, 22]],
  43: [["Odchod do Egypta", 1, 7], ["Kameny před faraónovým domem", 8, 13]],
  44: [["Varování Judejcům v Egyptě", 1, 14], ["Lid odmítá poslechnout", 15, 19], ["Poslední slovo lidu", 20, 30]],
  45: [["Slovo pro Báruka", 1, 5]],
  46: [["Porážka faraónova vojska", 1, 12], ["Nepřítel přitáhne na Egypt", 13, 26], ["Povzbuzení pro Jákoba", 27, 28]],
  47: [["O Pelištejcích", 1, 7]],
  48: [["Zkáza Moábu", 1, 25], ["Pýcha Moábu", 26, 47]],
  49: [["O Amónovcích", 1, 6], ["O Edómu", 7, 22], ["O Damašku", 23, 27], ["O Kédaru a Chasóru", 28, 33], ["O Élamu", 34, 39]],
  50: [["Pád Babylónu a návrat Izraele", 1, 20], ["Soud nad Babylónem", 21, 46]],
  51: [["Zkáza Babylónu", 1, 58], ["Kniha potopená v Eufratu", 59, 64]],
  52: [["Pád Jeruzaléma", 1, 11], ["Zničení chrámu a odvedení lidu", 12, 30], ["Propuštěný král Jójakín", 31, 34]],
};

const toSection = ([title, startVerse, endVerse]: Row): SectionHeading => ({ title, startVerse, endVerse });

const chapters: ChapterHeadings[] = Object.entries(CHAPTERS).map(([chapter, rows]) => ({
  chapter: Number(chapter),
  sections: rows.map(toSection),
}));

export const JEREMIAH_HEADINGS: BookHeadings = {
  bookId: "jeremiah",
  bookName: "Jeremjáš",
  // Division after M. D. Coogan, see the sources in book-history.ts.
  bookStructure: [
    {
      title: "Varování Judsku a Jeruzalému",
      chapters: "1–25",
      description: "Povolání, výzvy k návratu, prorokovy nářky",
      note: "Nejdelší část knihy. Jeremjáš volá lid zpátky k Bohu a ukazuje to na obyčejných věcech: na pásu, na hrnčířově hlíně, na fících. A otevřeně Bohu říká, co ho to stojí. Slova pocházejí z různých let a nejdou po sobě podle času.",
    },
    {
      title: "Spor o pravdu",
      chapters: "26–29",
      description: "Soud s Jeremjášem, falešní proroci, dopis do Babylóna",
      note: "Jeremjáš tu stojí proti prorokům, kteří slibují rychlý konec potíží. Jde mu o život. Odvedeným do Babylóna píše, ať tam staví domy a usilují o pokoj města.",
    },
    {
      title: "Slova útěchy",
      chapters: "30–33",
      description: "Návrat domů, nová smlouva, koupě pole v obleženém městě",
      note: "Kniha se tu obrací od varování k naději: návrat domů, nová smlouva, znovu postavené město. Efrajim a Samařsko ukazují na severní království, které zaniklo dávno před Jeremjášem. Kdy zazněla slova z kapitol 30 a 31, kniha neříká. Kapitoly 32 a 33 patří do obleženého Jeruzaléma.",
    },
    {
      title: "Pád Jeruzaléma",
      chapters: "34–45",
      description: "Poslední roky města, vězení, odchod do Egypta",
      note: "Vyprávění o posledních letech města. Král se proroka ptá na radu, ale neposlechne ho. Jeremjáš skončí ve vězení i v cisterně. Po pádu města ho přeživší vezmou s sebou do Egypta.",
    },
    {
      title: "Slova o národech",
      chapters: "46–51",
      description: "Od Egypta po Babylón",
      note: "Slova o okolních národech. Nejdelší patří Babylónu: i moc, která zničila Jeruzalém, má svůj konec.",
    },
    {
      title: "Dovětek",
      chapters: "52",
      description: "Pád města ještě jednou, podobně jako ve 2. knize Královské",
      note: "Kniha se ještě jednou vrací k pádu města. Končí ale vězněm, kterého babylónský král propustil a pozval ke svému stolu.",
    },
  ],
  chapters,
};
