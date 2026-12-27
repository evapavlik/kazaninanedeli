import type { BookHeadings } from "./chapter-headings";
import { buildChapters } from "./chapter-headings-build";

/** Sections were divided from the ČEP text itself; the titles are our own. */
export const REVELATION_HEADINGS: BookHeadings = {
  bookId: "revelation",
  bookName: "Zjevení",
  bookStructure: [
    {
      title: "Dopisy sedmi církvím",
      chapters: "1–3",
      description: "Jan na Patmu, sedm sborů, chvála i výtky",
      note: "Než začnou velké obrazy, mluví kniha k obyčejným sborům. Každý dostane dopis na míru: co se daří, co bolí a co je potřeba změnit.",
    },
    {
      title: "Trůn a Beránek",
      chapters: "4–5",
      description: "Pohled do nebe, zapečetěná kniha",
      note: "Dřív než přijdou pohromy, vidí Jan, kdo sedí na trůnu. Čeká lva a uvidí obětovaného Beránka. Odtud se dá číst celý zbytek knihy.",
    },
    {
      title: "Pečeti a polnice",
      chapters: "6,1–11,18",
      description: "Pohromy, zástup z národů, dva svědkové",
      note: "Obrazy války, hladu a zkázy jdou po sedmi. Mezi nimi jsou zastavení, třeba zástup, který nikdo nespočítá, a Bůh, který stírá slzy.",
    },
    {
      title: "Žena, drak a šelmy",
      chapters: "11,19–14,20",
      description: "Boj dobra a zla v obrazech",
      note: "Kniha odkrývá, co stojí za tlakem, který sbory zažívají. Drak zuří, ale je poražený. Šelma chce, aby se jí klaněli všichni.",
    },
    {
      title: "Pád Babylónu",
      chapters: "15–18",
      description: "Poslední pohromy, konec velkého města",
      note: "Babylón tu nejspíš znamená Řím, město na sedmi pahorcích (Zj 17,9). Svět nad jeho pádem naříká, hlavně kupci. Seznam jejich zboží končí lidskými životy.",
    },
    {
      title: "Poslední vítězství",
      chapters: "19–20",
      description: "Beránkova svatba, konec zla, soud",
      note: "Zlo má konec a smrt taky. O tom, jak rozumět tisíci letům ve dvacáté kapitole, se křesťané přou odedávna.",
    },
    {
      title: "Nové nebe a nová země",
      chapters: "21–22",
      description: "Bůh bydlí s lidmi, řeka živé vody",
      note: "Lidé tu neutíkají do nebe, město sestupuje k nim. Bůh bydlí s lidmi a stírá jim slzy z očí. Kniha končí prosbou, aby Ježíš přišel.",
    },
  ],
  chapters: buildChapters({
    1: [["Úvod a pozdrav", 1, 8], ["Jan na Patmu", 9, 20]],
    2: [["Efez", 1, 7], ["Smyrna", 8, 11], ["Pergamon", 12, 17], ["Thyatiry", 18, 29]],
    3: [["Sardy", 1, 6], ["Filadelfie", 7, 13], ["Laodikea", 14, 22]],
    4: [["Trůn v nebi", 1, 11]],
    5: [["Kdo otevře knihu?", 1, 5], ["Beránek je hoden", 6, 14]],
    6: [["Čtyři jezdci", 1, 8], ["Volání zabitých", 9, 11], ["Šestá pečeť", 12, 17]],
    7: [["Označení Božích služebníků", 1, 8], ["Zástup ze všech národů", 9, 17]],
    8: [["Ticho a modlitby", 1, 5], ["První čtyři polnice", 6, 13]],
    9: [["Kobylky z propasti", 1, 12], ["Šestá polnice", 13, 21]],
    10: [["Anděl s knížkou", 1, 11]],
    11: [["Dva svědkové", 1, 14], ["Sedmá polnice", 15, 18], ["Otevřený chrám v nebi", 19, 19]],
    12: [["Žena a drak", 1, 6], ["Boj na nebi", 7, 12], ["Drak pronásleduje ženu", 13, 18]],
    13: [["Šelma z moře", 1, 10], ["Šelma ze země", 11, 18]],
    14: [["Beránek na Siónu", 1, 5], ["Poselství tří andělů", 6, 13], ["Žeň", 14, 20]],
    15: [["Píseň těch, kdo zvítězili", 1, 4], ["Sedm andělů", 5, 8]],
    16: [["Sedm nádob hněvu", 1, 21]],
    17: [["Žena na šelmě", 1, 18]],
    18: [["Pád Babylónu", 1, 8], ["Nářek králů a kupců", 9, 20], ["Město ztichne", 21, 24]],
    19: [["Haleluja v nebi", 1, 5], ["Beránkova svatba", 6, 10], ["Jezdec na bílém koni", 11, 21]],
    20: [["Tisíc let", 1, 6], ["Konec satana", 7, 10], ["Poslední soud", 11, 15]],
    21: [["Všechno nové", 1, 8], ["Nový Jeruzalém", 9, 27]],
    22: [["Řeka živé vody", 1, 5], ["Přijdu brzo", 6, 21]],
  }),
};
