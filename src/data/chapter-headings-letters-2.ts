import type { BookHeadings } from "./chapter-headings";
import { buildChapters } from "./chapter-headings-build";

/** Sections were divided from the ČEP text itself; the titles are our own. */

export const SECOND_CORINTHIANS_HEADINGS: BookHeadings = {
  bookId: "2corinthians",
  bookName: "2. Korintským",
  bookStructure: [
    {
      title: "Útěcha a vysvětlení",
      chapters: "1,1–2,13",
      description: "Soužení v Asii, odložená cesta, dopis v slzách",
      note: "Pavel začíná útěchou, protože ji sám potřeboval. Pak vysvětluje, proč nepřijel, jak slíbil, a prosí sbor, ať odpustí tomu, kdo ho zarmoutil.",
    },
    {
      title: "Poklad v hliněných nádobách",
      chapters: "2,14–7,4",
      description: "Služba nové smlouvě, křehkost, smíření",
      note: "Srdce dopisu. Pavel nemluví o svých úspěších, ale o tom, jak křehký člověk nese něco, co není z něho. Odtud jsou slova o novém stvoření a prosba: dejte se smířit s Bohem.",
    },
    {
      title: "Titus se vrací",
      chapters: "7,5–16",
      description: "Dobrá zpráva z Korintu a úleva",
      note: "Pavel navazuje na vyprávění, které přerušil ve druhé kapitole. Titus přinesl zprávu, že Korintským na Pavlovi záleží. Bolestný dopis nakonec pomohl.",
    },
    {
      title: "Sbírka pro Jeruzalém",
      chapters: "8–9",
      description: "Štědrost Makedonců, radostný dárce",
      note: "Pavel prosí o peníze pro chudé a nepřikazuje. Připomíná Krista, který byl bohatý a stal se chudým, a chce, aby každý dal, jak se sám rozhodl.",
    },
    {
      title: "Síla ve slabosti",
      chapters: "10–13",
      description: "Spor s „veleapoštoly“, osten v těle, požehnání",
      note: "Tón se prudce změní. Jiní kazatelé Pavla shazují a on se brání tak, že se chlubí tím, čím by se nikdo nechlubil: ranami, strachem a slabostí.",
    },
  ],
  chapters: buildChapters({
    1: [["Pozdrav", 1, 2], ["Bůh veškeré útěchy", 3, 11], ["Proč Pavel nepřijel", 12, 24]],
    2: [["Dopis psaný v slzách", 1, 4], ["Odpusťte mu a potěšte ho", 5, 11], ["Neklid v Troadě", 12, 13], ["Vůně Kristova", 14, 17]],
    3: [["Vy jste náš doporučující list", 1, 3], ["Litera zabíjí, Duch dává život", 4, 11], ["Závoj a svoboda", 12, 18]],
    4: [["Světlo, které nezvěstuje samo sebe", 1, 6], ["Poklad v hliněných nádobách", 7, 15], ["Den ze dne nový", 16, 18]],
    5: [["Stan a věčný dům", 1, 10], ["Láska Kristova nás má ve své moci", 11, 15], ["Nové stvoření a smíření", 16, 21]],
    6: [["Nyní je den spásy", 1, 2], ["Chudí, a přece mnohé obohacují", 3, 10], ["Udělejte nám místo ve svém srdci", 11, 13], ["Chrám Boha živého", 14, 18]],
    7: [["Dejte nám místo", 1, 4], ["Titus přináší útěchu", 5, 7], ["Zármutek, který vedl k pokání", 8, 13], ["Titova radost", 14, 16]],
    8: [["Štědrost chudých Makedonců", 1, 6], ["Kristus se stal chudým", 7, 9], ["Aby nastalo vyrovnání", 10, 15], ["Titus a dva bratři", 16, 24]],
    9: [["Ať je dar připravený", 1, 5], ["Radostný dárce", 6, 11], ["Dar, který vede k díkům", 12, 15]],
    10: [["Zbraně, které nejsou z tohoto světa", 1, 6], ["Slabý zblízka, silný v dopisech", 7, 11], ["Kdo se chlubí, ať se chlubí v Pánu", 12, 18]],
    11: [["Obava o sbor", 1, 6], ["Evangelium zadarmo", 7, 15], ["Pavel mluví „z nerozumu“", 16, 21], ["Co všechno vytrpěl", 22, 33]],
    12: [["Vidění a osten v těle", 1, 10], ["Nestojím o váš majetek, ale o vás", 11, 18], ["Obavy před návštěvou", 19, 21]],
    13: [["Zkoumejte sami sebe", 1, 10], ["Pozdrav a požehnání", 11, 13]],
  }),
};

export const FIRST_PETER_HEADINGS: BookHeadings = {
  bookId: "1peter",
  bookName: "1. Petrův",
  bookStructure: [
    {
      title: "Živá naděje",
      chapters: "1,1–12",
      description: "Pozdrav cizincům a chvála za nové narození",
      note: "Dopis oslovuje lidi, kteří jsou ve svém okolí cizí, a hned začíná chválou. Nejdřív mluví o naději, teprve potom o zkouškách.",
    },
    {
      title: "Boží lid",
      chapters: "1,13–2,10",
      description: "Svatost, láska, živé kameny",
      note: "Kdo nikam nepatří, slyší, že patří Bohu. Obrazy ze Starého zákona, vyvolený rod, kněžstvo a svatý národ, tu dostávají lidé, kteří dřív „vůbec nebyli lid“.",
    },
    {
      title: "Jak žít mezi druhými",
      chapters: "2,11–4,11",
      description: "Úřady, domácnost, dobro jako odpověď na zlo",
      note: "Rady pro život mezi lidmi, kteří křesťanům nerozumějí: neoplácet, konat dobro a umět říct, v co doufáme. Slova o služebnících a ženách vycházejí z tehdejší domácnosti a je dobré je tak číst.",
    },
    {
      title: "Když přijde zkouška",
      chapters: "4,12–5,14",
      description: "Podíl na Kristově utrpení, pastýři, pozdravy",
      note: "Utrpení pro víru dopis nehledá ani neoslavuje. Říká jen, že není znamením, že by Bůh odešel. Na konci prosí starší, ať nejsou pány, ale příkladem.",
    },
  ],
  chapters: buildChapters({
    1: [["Pozdrav cizincům", 1, 2], ["Živá naděje", 3, 9], ["Co hledali proroci", 10, 12], ["Buďte svatí", 13, 21], ["Milujte se z upřímného srdce", 22, 25]],
    2: [["Jako novorozené děti", 1, 3], ["Živé kameny", 4, 10], ["Cizinci bez domovského práva", 11, 12], ["Svobodní, a přece s úctou", 13, 17], ["Služebníci a Kristův příklad", 18, 25]],
    3: [["Ženy a muži", 1, 7], ["Neodplácejte zlým za zlé", 8, 12], ["Buďte připraveni mluvit o naději", 13, 17], ["Kristus, Noe a křest", 18, 22]],
    4: [["Nový způsob života", 1, 6], ["Láska přikryje množství hříchů", 7, 11], ["Radost uprostřed zkoušky", 12, 19]],
    5: [["Pastýři podle Božího srdce", 1, 4], ["Pokora a bdělost", 5, 11], ["Pozdravy z „Babylónu“", 12, 14]],
  }),
};

export const FIRST_JOHN_HEADINGS: BookHeadings = {
  bookId: "1john",
  bookName: "1. Janův",
  bookStructure: [
    {
      title: "Co jsme viděli a slyšeli",
      chapters: "1,1–4",
      description: "Slovo života, kterého se dalo dotknout",
      note: "Místo pozdravu svědectví: slyšeli jsme, viděli jsme, dotýkali jsme se. Na tom dopisu záleží, protože někdo popíral, že Ježíš přišel v těle.",
    },
    {
      title: "Bůh je světlo",
      chapters: "1,5–2,27",
      description: "Vyznání hříchů, láska k bratru, varování",
      note: "Žít ve světle neznamená být bez chyby. Znamená to svůj hřích přiznat a nenávidět při tom nikoho. V závěru dopis poprvé mluví o těch, kdo ze sboru odešli.",
    },
    {
      title: "Boží děti",
      chapters: "2,28–4,6",
      description: "Čí jsme, láska činem, rozlišování duchů",
      note: "Hlavní slovo je „děti“. Kdo patří Bohu, pozná se podle lásky, a ta se měří činem, ne slovem. A když nás obviňuje vlastní srdce, Bůh je větší než naše srdce.",
    },
    {
      title: "Bůh je láska",
      chapters: "4,7–5,5",
      description: "On miloval první, láska zahání strach",
      note: "Vrchol dopisu. Láska tu není náš výkon, ale odpověď: Bůh miloval první. Proto se nedá milovat Bůh a přitom nenávidět člověka vedle.",
    },
    {
      title: "Jistota",
      chapters: "5,6–21",
      description: "Svědectví o Synu, důvěra v modlitbě",
      note: "Dopis končí tím, proč vznikl: abyste věděli, že máte věčný život. Je určený lidem, které odchod druhých znejistil.",
    },
  ],
  chapters: buildChapters({
    1: [["Slovo života", 1, 4], ["Bůh je světlo", 5, 10]],
    2: [["Máme přímluvce", 1, 2], ["Kdo ho zná, žije jako on", 3, 6], ["Staré a nové přikázání", 7, 11], ["Děti, otcové, mládenci", 12, 14], ["Svět pomíjí", 15, 17], ["Ti, kdo odešli", 18, 27], ["Zůstávejte v něm", 28, 29]],
    3: [["Jsme Boží děti", 1, 3], ["Hřích a spravedlnost", 4, 10], ["Láska činem, ne slovem", 11, 18], ["Bůh je větší než naše srdce", 19, 24]],
    4: [["Zkoumejte duchy", 1, 6], ["Bůh je láska", 7, 16], ["Láska zahání strach", 17, 21]],
    5: [["Víra, která přemáhá svět", 1, 5], ["Svědectví o Synu", 6, 12], ["Důvěra v modlitbě", 13, 17], ["Co víme jistě", 18, 21]],
  }),
};
