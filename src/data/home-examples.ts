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
  // Neděle po Zjevení, Mk 1,4-11
  b12: [
    { category: "actor", quote: "Celá judská krajina i všichni z Jeruzaléma", note: "Všichni. Co je vyhnalo z města až na poušť?" },
    { category: "question", quote: "vyznávali své hříchy", note: "Nahlas, před ostatními. Kde na to máme místo my?" },
  ],
  // 2. neděle po Zjevení, J 1,43-51
  b13: [
    { category: "keyword", quote: "Následuj mě", note: "Dvě slova, žádné vysvětlení. Stačilo by mi to?" },
    { category: "actor", quote: "Vyhledal Filipa", note: "Ježíš hledá první. Kdo našel mě?" },
  ],
  // 3. neděle po Zjevení, Mk 1,14-20
  b14: [
    { category: "tension", quote: "Když byl Jan uvězněn", note: "Zlá zpráva, a právě tehdy Ježíš začíná kázat tu dobrou. Kde to vidím dnes?" },
    { category: "keyword", quote: "přiblížilo se království Boží", note: "Přiblížilo. Jak blízko je u nás?" },
  ],
  // 4. neděle po Zjevení, Mk 1,21-28
  b15: [
    { category: "tension", quote: "jako ten, kdo má moc, a ne jako zákoníci", note: "Jak zní řeč, která má moc, a přitom nekřičí?" },
    { category: "question", quote: "V jejich synagóze byl právě člověk", note: "Seděl mezi nimi. Věděl o něm někdo?" },
  ],
  // Uvedení Páně do chrámu, Lk 2,22-40
  b16: [
    { category: "keyword", quote: "dvě hrdličky nebo dvě holoubata", note: "Oběť chudých. Bůh přichází do rodiny, která nemá na beránka." },
    { category: "question", quote: "přinesli Ježíše do Jeruzaléma", note: "Co neseme do chrámu my?" },
  ],
  // 1. neděle postní, Mk 1,9-15
  b23: [
    { category: "actor", quote: "byl v Jordánu od Jana pokřtěn", note: "Vstoupil do stejné vody jako všichni ostatní. Proč to udělal?" },
    { category: "keyword", quote: "nebesa rozevřená", note: "Rozevřená. A já se někdy modlím, jako by byla zavřená." },
  ],
  // 2. neděle postní, Mk 8,31-38
  b24: [
    { category: "question", quote: "musí mnoho trpět", note: "Musí? Kdo nebo co ho k tomu nutí?" },
    { category: "tension", quote: "zavržen od starších, velekněží a zákoníků", note: "Zavrhnou ho ti nejzbožnější. Poznali bychom ho my?" },
  ],
  // 3. neděle postní, J 2,13-22
  b25: [
    { category: "tension", quote: "V chrámu našel prodavače dobytka", note: "Čekal by modlitbu, našel trh. Co by našel u nás?" },
    { category: "actor", quote: "jak sedí za stoly", note: "Sedí. Zvykli si. Na co jsme si zvykli my?" },
  ],
  // 4. neděle postní, J 3,14-21
  b26: [
    { category: "question", quote: "Jako Mojžíš vyvýšil hada na poušti", note: "Proč se mají dívat právě na to, co je zabíjelo?" },
    { category: "keyword", quote: "Bůh tak miloval svět", note: "Svět, ne jen věřící. Říkám to lidem takhle široce?" },
  ],
  // 5. neděle postní, J 12,20-33
  b27: [
    { category: "keyword", quote: "rádi bychom viděli Ježíše", note: "S touhle prosbou přicházejí lidé i v neděli. Uvidí ho?" },
    { category: "actor", quote: "byli Řekové", note: "Ptají se ti zvenčí. Kdo jsou dnes moji Řekové?" },
  ],
  // Květná neděle, Mk 14,1-15,47
  b28: [
    { category: "tension", quote: "Jen ne při svátečním shromáždění", note: "Bojí se lidí, ne Boha. A čeho se bojím já?" },
    { category: "question", quote: "jak by se Ježíše lstí zmocnili", note: "Proč lstí, když učil veřejně?" },
  ],
  // Hod Boží velikonoční, J 20,1-18
  b32: [
    { category: "keyword", quote: "když ještě byla tma", note: "Vzkříšení už je, a ona to ještě neví. Kde jsem takhle potmě já?" },
    { category: "actor", quote: "šla Marie Magdalská k hrobu", note: "Nejde vítat živého, jde k mrtvému. A přesto jde." },
  ],
};
