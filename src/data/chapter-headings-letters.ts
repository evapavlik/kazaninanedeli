import type { BookHeadings } from "./chapter-headings";
import { buildChapters } from "./chapter-headings-build";

/** Sections were divided from the ČEP text itself; the titles are our own. */

export const EPHESIANS_HEADINGS: BookHeadings = {
  bookId: "ephesians",
  bookName: "Efezským",
  bookStructure: [
    {
      title: "Co Bůh udělal",
      chapters: "1–3",
      description: "Chvála, spasení z milosti, jeden lid ze dvou",
      note: "Tahle půlka hlavně chválí a děkuje, skoro nic nepřikazuje. Bůh si nás vybral, dal nám život z milosti a zbořil zeď mezi židy a pohany.",
    },
    {
      title: "Jak podle toho žít",
      chapters: "4–6",
      description: "Jednota, nový život, rodina, Boží zbroj",
      note: "Druhá půlka začíná slovem „proto“. Z toho, co Bůh udělal, vyplývá, jak spolu mluvit, odpouštět si a žít doma. Pokyny pro ženy, muže, děti a otroky patří do tehdejší domácnosti. Uvozuje je věta, ať se jedni podřizují druhým (Ef 5,21).",
    },
  ],
  chapters: buildChapters({
    1: [["Pozdrav", 1, 2], ["Chvála za všechno, co jsme dostali", 3, 14], ["Prosba o osvícený zrak", 15, 23]],
    2: [["Z milosti jste spaseni", 1, 10], ["Zbořená zeď", 11, 18], ["Už nejste cizinci", 19, 22]],
    3: [["Tajemství, které patří i pohanům", 1, 13], ["Modlitba na kolenou", 14, 21]],
    4: [["Jedno tělo, jeden Duch", 1, 6], ["Každý dostal svůj dar", 7, 16], ["Staré a nové lidství", 17, 24], ["Jak spolu mluvit a odpouštět si", 25, 32]],
    5: [["Žijte v lásce", 1, 7], ["Děti světla", 8, 14], ["Nepromarněte tento čas", 15, 20], ["Muž a žena", 21, 33]],
    6: [["Děti a rodiče", 1, 4], ["Otroci a páni", 5, 9], ["Boží zbroj", 10, 20], ["Závěr a pozdrav", 21, 24]],
  }),
};

export const PHILIPPIANS_HEADINGS: BookHeadings = {
  bookId: "philippians",
  bookName: "Filipským",
  bookStructure: [
    {
      title: "Pavel ve vězení",
      chapters: "1,1–26",
      description: "Vděčnost, okovy, život nebo smrt",
      note: "Pavel děkuje za přátele a vypráví, jak se mu ve vězení daří. Neví, jestli ho čeká život, nebo smrt. Přesto mluví o radosti.",
    },
    {
      title: "Držte při sobě",
      chapters: "1,27–2,30",
      description: "Jednota, Kristova pokora, Timoteus a Epafroditos",
      note: "Pavel prosí, aby nikdo nehleděl jen na sebe. Jako příklad staví před oči Krista, který se ponížil až na kříž, a pak dva přátele, Timotea a Epafrodita.",
    },
    {
      title: "Běžím k cíli",
      chapters: "3,1–4,1",
      description: "Varování, zisk a ztráta, občanství v nebesích",
      note: "Tón se náhle přiostří. Pavel varuje před těmi, kdo spoléhají na obřízku, a mluví o sobě: co dřív pokládal za zisk, pustil kvůli Kristu. U cíle ještě není, ale běží.",
    },
    {
      title: "Radost a díky",
      chapters: "4,2–23",
      description: "Smíření, pokoj, poděkování za dar",
      note: "Závěr je osobní. Pavel prosí dvě ženy, aby se shodly, zve k radosti a děkuje za pomoc, kterou mu Filipští poslali.",
    },
  ],
  chapters: buildChapters({
    1: [["Pozdrav", 1, 2], ["Vděčná modlitba za přátele", 3, 11], ["Okovy, které pomohly evangeliu", 12, 18], ["Život, nebo smrt", 19, 26], ["Stůjte pevně", 27, 30]],
    2: [["Mějte stejnou lásku", 1, 4], ["Kristus se ponížil", 5, 11], ["Jako hvězdy ve světě", 12, 18], ["Timoteus a Epafroditos", 19, 30]],
    3: [["Zisk, který se stal ztrátou", 1, 11], ["Běžím k cíli", 12, 16], ["Občané nebes", 17, 21]],
    4: [["Prosba o smíření", 1, 3], ["Radujte se v Pánu", 4, 9], ["Díky za pomoc", 10, 20], ["Pozdravy", 21, 23]],
  }),
};

export const HEBREWS_HEADINGS: BookHeadings = {
  bookId: "hebrews",
  bookName: "Židům",
  bookStructure: [
    {
      title: "Syn, který se stal naším bratrem",
      chapters: "1–2",
      description: "Bůh promluvil v Synu, který je víc než andělé",
      note: "Autor začíná vysoko: Syn je odlesk Boží slávy, víc než andělé. A hned dodává, že se stal jedním z nás a prošel utrpením, aby nám mohl pomoci.",
    },
    {
      title: "Dnes poslouchejte",
      chapters: "3,1–4,13",
      description: "Mojžíš, poušť a odpočinek, který ještě čeká",
      note: "Autor připomíná generaci, která vyšla z Egypta, a přesto nedošla. Z žalmu si bere slovo „dnes“ a prosí, ať posluchači nezatvrzují srdce.",
    },
    {
      title: "Velekněz, který nám rozumí",
      chapters: "4,14–10,18",
      description: "Melchisedech, nová smlouva, jedna oběť navždy",
      note: "Střed celé knihy. Ježíš je velekněz, který zná naši slabost. Autor to ukazuje na chrámové službě: kněží obětovali stále znovu, Ježíš obětoval jednou provždy sám sebe.",
    },
    {
      title: "Vytrvejte",
      chapters: "10,19–12,29",
      description: "Naděje, svědkové víry, běh s pohledem na Ježíše",
      note: "Z výkladu se stává povzbuzení. Posluchači už kvůli víře něco vytrpěli a docházejí jim síly. Autor před ně staví dlouhou řadu lidí, kteří věřili, i když cíle nedošli.",
    },
    {
      title: "Jak spolu žít",
      chapters: "13",
      description: "Láska, pohostinnost, vězni, závěrečné požehnání",
      note: "Na konec praktické věci: přijímat hosty, myslet na vězně, nelpět na penězích. Tady teprve text připomíná dopis, s požehnáním a pozdravy.",
    },
  ],
  chapters: buildChapters({
    1: [["Bůh promluvil v Synu", 1, 4], ["Víc než andělé", 5, 14]],
    2: [["Držme se toho, co jsme slyšeli", 1, 4], ["Ježíš se stal jedním z nás", 5, 18]],
    3: [["Věrný jako Mojžíš, a víc", 1, 6], ["„Jestliže dnes uslyšíte jeho hlas“", 7, 19]],
    4: [["Odpočinek, který ještě čeká", 1, 11], ["Živé slovo", 12, 13], ["Velekněz, který má soucit", 14, 16]],
    5: [["Jak se stal veleknězem", 1, 10], ["Mléko a hutný pokrm", 11, 14]],
    6: [["Jděme dál", 1, 12], ["Slib pevný jako kotva", 13, 20]],
    7: [["Melchisedech a Abraham", 1, 10], ["Kněz podle nového řádu", 11, 19], ["Kněz navěky", 20, 28]],
    8: [["Služba v pravé svatyni", 1, 6], ["Nová smlouva", 7, 13]],
    9: [["Stánek první smlouvy", 1, 10], ["Kristova krev", 11, 14], ["Prostředník nové smlouvy", 15, 22], ["Jednou provždy", 23, 28]],
    10: [["Oběti, které nestačí", 1, 10], ["Jediná oběť navždy", 11, 18], ["Přistupujme s důvěrou", 19, 25], ["Vážné varování", 26, 31], ["Neztrácejte odvahu", 32, 39]],
    11: [["Co je víra", 1, 3], ["Ábel, Henoch, Noé", 4, 7], ["Abraham a Sára", 8, 22], ["Mojžíš a cesta z Egypta", 23, 31], ["Další svědkové víry", 32, 40]],
    12: [["Běh s pohledem na Ježíše", 1, 3], ["Bůh nás vychovává jako syny", 4, 11], ["Usilujte o pokoj", 12, 17], ["Hora Sínaj a hora Sión", 18, 29]],
    13: [["Láska v běžném životě", 1, 6], ["Ježíš Kristus tentýž včera i dnes", 7, 16], ["Prosba o modlitbu", 17, 19], ["Požehnání a pozdravy", 20, 25]],
  }),
};
