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
  deuteronomy: {
    lead: "Izrael stojí na hranici zaslíbené země a Mojžíš se s ním loučí. Ohlíží se za cestou a prosí lid, ať nezapomene, kdo ho vyvedl z otroctví. Celá kniha vede k jedné volbě: vybrat si život.",
    timeline: [
      { when: "příběh", what: "Mojžíš mluví k lidu v Moábu, těsně před vstupem do země", ref: "Dt 1,1-5" },
      { when: "7. století", what: "Za krále Jošijáše se v chrámu najde kniha zákona. Mnozí v ní vidí jádro Deuteronomia", ref: "2Kr 22,8", turningPoint: true },
      { when: "6. století", what: "Babylónské zajetí. Kniha se čte jako vysvětlení, proč se to stalo", ref: "Dt 28,64" },
      { when: "konec zajetí", what: "Přibývá začátek a konec knihy", ref: "podle části badatelů" },
    ],
    speaker: "Mojžíš. Kniha je psaná jako jeho řeči na rozloučenou.",
    audience: "Lidu před vstupem do země. Později i těm, kdo se do ní vraceli ze zajetí.",
    origin: [
      "Za nejstarší část se považují zákony v kapitolách 12 až 26. Kolem nich postupně přibývaly řeči a závěr.",
      "Kniha se podobá starověkým smlouvám mezi králem a jeho poddanými. Místo strachu z krále ale stojí na lásce k Bohu.",
      "Část tradic nejspíš přinesli do Judska uprchlíci ze severního království, když ho zničila Asýrie.",
    ],
    disputed: "Kdo a kdy knihu napsal. Tradice ji připisuje Mojžíšovi. Většina badatelů ji klade do 7. až 5. století, konzervativnější výklad hlavní podobu už do doby prvních králů. Jisté není ani to, že kniha nalezená v chrámu bylo právě Deuteronomium. Letopočty jsou před Kristem.",
    sources: [
      "Dt 1,1-5; 12–26; 28,64; 2Kr 22,8 (ČEP)",
      "Asbury Bible Commentary, 1992, Deuteronomy: Structure, Meaning, and Significance; Authorship, Composition, Date",
      "Wikipedie: Book of Deuteronomy (uvádí mj. W. M. L. de Wetteho, 1805, a M. Weinfelda)",
    ],
  },
  "1kings": {
    lead: "Kniha začíná slávou krále Šalomouna a končí rozdělenou zemí. Vypráví ji někdo, kdo už ví, jak to dopadlo: království zaniklo a chrám shořel. Ptá se proč. A všímá si proroků, které králové nechtěli slyšet.",
    timeline: [
      { when: "kolem 971", what: "Šalomoun se stává králem a pak staví chrám", ref: "1Kr 1; 6,1" },
      { when: "po něm", what: "Království se dělí na Izrael a Judu. Za krále Achaba vystoupí Elijáš", ref: "1Kr 12; 17" },
      { when: "kolem 586", what: "Babylóňané zničí Jeruzalém i chrám", ref: "2Kr 25", turningPoint: true },
      { when: "po roce 561", what: "Kniha dostává konečnou podobu", ref: "2Kr 25,27" },
    ],
    speakerLabel: "Kdo vypráví",
    speaker: "Vypravěče neznáme. Židovská tradice myslela na Jeremjáše.",
    audience: "Lidem, kteří přišli o zemi, krále i chrám.",
    origin: [
      "První a druhá Královská byly původně jedna kniha. Rozdělil je až řecký překlad.",
      "Autor sám jmenuje starší prameny, třeba Knihu příběhů Šalomounových (1Kr 11,41). Vyprávění o Elijášovi nejspíš kolovala samostatně.",
      "Knihu většina badatelů spojuje s Deuteronomiem a s řadou od Jozua po Královské. Všechny měří dějiny stejně: věrností Bohu.",
      "Není to kronika v dnešním smyslu. Mocného krále Omrího odbude pár větami, chudé vdově v Sareptě věnuje celý příběh.",
    ],
    disputed: "Kolikrát se kniha přepracovávala. Mnozí počítají s prvním vydáním za krále Jošijáše, ještě před pádem Jeruzaléma, a s druhým v zajetí. Přesné letopočty králů jsou také nejisté. Letopočty jsou před Kristem.",
    sources: [
      "1Kr 6,1; 11,41; 12; 16,21-28; 17; 2Kr 25 (ČEP)",
      "Asbury Bible Commentary, 1992, 1–2 Kings: Title and Content; Authorship, Composition, and Date; Literary Structure and Purpose",
      "Wikipedie: Books of Kings (k jednotným dějinám uvádí M. Notha)",
    ],
  },
  "1timothy": {
    lead: "Dopis mladému člověku, který má vést sbor a není to pro něj lehké. Šíří se tam zmatené učení a on má držet směr. Dostává rady k bohoslužbě, službě i penězům. A hlavně povzbuzení, ať nezanedbává svůj dar.",
    timeline: [
      { when: "62–66", what: "Sem dopis patří, pokud ho psal Pavel", ref: "1Tm 1,3" },
      { when: "konec 1. až půlka 2. století", what: "Sem ho klade většina dnešních badatelů", ref: "sporné" },
      { when: "kolem 180", what: "Irenej z Lyonu dopis jasně připisuje Pavlovi", ref: "Proti herezím" },
    ],
    speakerLabel: "Kdo píše",
    speaker: "Podle úvodu Pavel. Většina badatelů myslí na pozdějšího autora.",
    audience: "Timoteovi, který má na starosti sbor v Efezu.",
    origin: [
      "Spolu s druhým dopisem Timoteovi a s dopisem Titovi se mu říká pastorální, tedy pastýřský. Všechny tři mluví o vedení sboru.",
      "Proti Pavlovi jako autorovi mluví jiný slovník a styl, propracovanější služby v církvi a cesta, kterou Skutky neznají.",
      "Zastánci Pavla odpovídají, že píše blízkému spolupracovníkovi, ne sboru, a že cesta mohla spadat do doby, kterou už Skutky nepopisují.",
    ],
    disputed: "Zda dopis napsal Pavel, a tím i kdy vznikl. Sporný je také výklad slov o mlčení žen (1Tm 2,11-12). Některé církve jimi zdůvodňují, proč ženy nemohou být kněžkami, jiné je vykládají jinak. Badatelé upozorňují i na rozdíl proti Ga 3,28.",
    sources: [
      "1Tm 1,1-3; 2,11-12; 3; 4,14 (ČEP)",
      "Asbury Bible Commentary, 1992, 1 Timothy: Authorship and Dating; Historical Background and Purpose",
      "Wikipedie: First Epistle to Timothy; Pastoral epistles",
    ],
  },
  revelation: {
    lead: "Kniha plná divokých obrazů vznikla pro obyčejné sbory pod tlakem. Neměla je vyděsit, ale podržet. Říká, že poslední slovo nemá Řím ani smrt, ale Beránek, a že Bůh jednou setře každou slzu.",
    timeline: [
      { when: "54–68", what: "V Římě vládne Nero. Číslo 666 nejspíš naráží na něj", ref: "Zj 13,18" },
      { when: "81–96", what: "Vládne císař Domicián. Sbory v Malé Asii jsou pod tlakem", ref: "Zj 2,10; 2,13" },
      { when: "kolem 95", what: "Jan na ostrově Patmos píše sedmi církvím", ref: "Zj 1,9-11", turningPoint: true },
    ],
    speakerLabel: "Kdo píše",
    speaker: "Jan, prorok na ostrově Patmos. Víc o sobě neříká.",
    audience: "Sedmi církvím v Malé Asii, třeba v Efezu nebo Laodikeji.",
    origin: [
      "Kniha je dopis, proroctví i apokalypsa zároveň. Apokalypsa znamená odhalení, ne konec světa.",
      "Obrazy vycházejí ze Starého zákona, hlavně z Daniele, Ezechiela, Izajáše, Zachariáše a žalmů. Kniha je málokdy přímo cituje, spíš na ně naráží.",
      "Do Bible se dostávala pomalu. Na Východě o ní dlouho pochybovali a výhrady k ní měl i Luther, který je později zmírnil.",
    ],
    disputed: "Který Jan ji napsal. Tradice myslí na apoštola, dnes v tom shoda není. Nejisté je i to, jak silné pronásledování bylo. Podle některých kniha hlavně varuje sbory, ať se nepřizpůsobují Římu. Na výkladu obrazů se křesťané neshodnou dodnes.",
    sources: [
      "Zj 1,1-11; 2–3; 13,18; 21,4 (ČEP)",
      "Asbury Bible Commentary, 1992, Revelation: Authorship, Date and Cultural Situation",
      "Wikipedie: Book of Revelation (uvádí mj. A. Yarbro Collinsovou)",
    ],
  },
  "2corinthians": {
    lead: "Mezi Pavlem a sborem v Korintu to skřípalo. Jedna návštěva skončila bolestí, pak přišel dopis psaný v slzách. Teď je většina věcí urovnaná a Pavel píše znovu. Je to jeho nejosobnější dopis: mluví o útěše, o vlastní křehkosti a o tom, že Boží síla se ukazuje ve slabosti.",
    timeline: [
      { when: "kolem 50", what: "Pavel přichází do Korintu, zůstává rok a půl a vzniká sbor", ref: "Sk 18,1-11" },
      { when: "asi 53–57", what: "Žije v Efezu a do Korintu píše. Krátká návštěva skončí zármutkem, po ní posílá dopis v slzách", ref: "2K 2,1-4" },
      { when: "potom", what: "Titus přináší dobrou zprávu. Pavel z Makedonie píše tento dopis", ref: "2K 7,5-7", turningPoint: true },
      { when: "nakonec", what: "Pavel se do Korintu chystá potřetí", ref: "2K 13,1; Sk 20,2-3" },
    ],
    speakerLabel: "Kdo píše",
    speaker: "Pavel. V pozdravu je s ním uvedený i Timoteus.",
    audience: "Sboru v Korintu a křesťanům v celé Achaji, tedy v okolí.",
    origin: [
      "Pavel psal do Korintu nejméně čtyřikrát. Zachovaly se dva dopisy. Ten nejstarší zmiňuje v 1K 5,9, dopis v slzách ve 2K 2,4 a oba se nejspíš ztratily.",
      "Od desáté kapitoly se tón prudce změní, ze smíru je ostrá obrana. Mnozí proto soudí, že tyto kapitoly patřily k jinému dopisu, možná právě k tomu v slzách.",
      "Do Korintu mezitím přišli jiní kazatelé, kteří Pavla zlehčovali. Pavel jim s ironií říká „veleapoštolové“ (2K 11,5).",
    ],
    disputed: "Že píše Pavel, vážně zpochybňované není. Sporné je, zda jde o jeden dopis, nebo o dva či víc spojených dohromady. Týká se to hlavně kapitol 10 až 13, někdy i 8 a 9 a oddílu 6,14–7,1. Nejisté je také, co přesně Pavel myslel ostnem v těle (2K 12,7).",
    sources: [
      "2K 1–2; 7; 10–13; 1K 5,9; Sk 18; 20 (ČEP)",
      "Asbury Bible Commentary, 1992, 2 Corinthians: The Church and Its Problems; The Occasion and Purpose",
      "Wikipedie: Second Epistle to the Corinthians (k dělení dopisu a sledu návštěv); Paul the Apostle (letopočty)",
    ],
  },
  "1peter": {
    lead: "Dopis lidem, kteří kvůli víře přestali zapadat. Sousedé je pomlouvají a nerozumějí, proč už nežijí jako dřív. Dopis jim neslibuje, že to hned přejde. Připomíná jim, čí jsou, a dává jim naději, se kterou se dá vydržet a neoplácet zlým.",
    timeline: [
      { when: "do roku 64", what: "Sem dopis patří, pokud ho psal Petr. Podle tradice zemřel v Římě za císaře Nerona", ref: "1Pt 1,1" },
      { when: "po roce 70", what: "Římu se začíná říkat Babylón. Stejné jméno je na konci dopisu, proto ho mnozí kladou až sem", ref: "1Pt 5,13" },
      { when: "kolem 81–96", what: "Vláda císaře Domiciána, další navrhovaná doba vzniku", ref: "sporné" },
    ],
    speakerLabel: "Kdo píše",
    speaker: "Podle úvodu apoštol Petr. Většina badatelů myslí na někoho z jeho okruhu v Římě.",
    audience: "Křesťanům v pěti krajích Malé Asie, většinou z pohanů.",
    origin: [
      "Dopis byl oběžný. Kraje v prvním verši možná jdou za sebou tak, jak je měl posel projít.",
      "Čtenářům říká cizinci. Tehdy to bylo i označení lidí bez domovského práva, kteří na daném místě žili, ale nepatřili tam.",
      "Podle závěru dopis vznikl „prostřednictvím Silvána“ (1Pt 5,12). Mohl ho za Petra napsat, ale také jen doručit.",
    ],
    disputed: "Zda dopis napsal Petr. Proti mluví vytříbená řečtina a jméno Babylón, pro něj úvod, stará tradice a možná pomoc Silvána. Nejisté je i to, zda šlo o úřední pronásledování. Dopis sám mluví hlavně o pomluvách a urážkách. Slova o duších ve vězení (1Pt 3,19) patří k nejtemnějším místům Nového zákona a výklady se liší.",
    sources: [
      "1Pt 1,1; 1,17-18; 2,11-12; 3,16-19; 4,3-4; 5,12-13 (ČEP)",
      "Asbury Bible Commentary, 1992, 1 Peter: Author; Recipients; Occasion (zastává Petrovo autorství)",
      "Wikipedie: First Epistle of Peter (uvádí mj. J. H. Elliotta, G. Stantona a K. Jobesovou)",
    ],
  },
  "1john": {
    lead: "Část lidí ze sboru odešla a ti, kdo zůstali, jsou nejistí. Kdo má pravdu? Patříme ještě Bohu? Dopis jim odpovídá klidně a stále dokola: Bůh je světlo, Bůh je láska a pozná se to podle toho, jak se máte rádi.",
    timeline: [
      { when: "předtím", what: "Sbor se rozdělil a část lidí odešla", ref: "1J 2,19", turningPoint: true },
      { when: "asi 95–110", what: "Vzniká dopis, nejspíš v Efezu", ref: "pravděpodobný odhad" },
      { when: "2. století", what: "Dopis zná Polykarp a později se připisuje apoštolu Janovi", ref: "Polykarp ze Smyrny" },
    ],
    speakerLabel: "Kdo píše",
    speaker: "Autor se nejmenuje. Tradice myslí na apoštola Jana.",
    audience: "Těm, kdo ve sboru zůstali. Kde žili, dopis neříká.",
    origin: [
      "Chybí pozdrav na začátku i na konci, jaký dopisy mívají. Autor čtenáře oslovuje „děti“ a „milovaní“.",
      "Myšlenky nejdou rovně za sebou, ale v kruzích. Světlo, láska a víra se vracejí a pokaždé něco přibude.",
      "Slovy i myšlenkami je dopis blízko Janovu evangeliu. Ti, kdo odešli, podle všeho popírali, že Ježíš přišel jako skutečný člověk (1J 4,2-3).",
      "V Kralické má verš 1J 5,7 navíc slova o Otci, Slovu a Duchu svatém. Do textu se dostala až později z latinských překladů, řecké rukopisy před 15. stoletím je nemají. Proto v ČEP nejsou.",
    ],
    disputed: "Kdo dopis napsal. Většina badatelů připisuje všechny tři Janovy listy jednomu autorovi. Zda je to tentýž člověk jako autor evangelia, v tom shoda není a většina kritických badatelů apoštola Jana za autora nepovažuje. Nejisté je i to, kdo přesně byli ti, kdo odešli.",
    sources: [
      "1J 1,1-4; 2,18-27; 4,1-6; 5,7-8.13 (ČEP, Kralická)",
      "Asbury Bible Commentary, 1992, 1 John: Author; Destination; The Situation",
      "Wikipedie: First Epistle of John (k autorství, stylu a k verši 1J 5,7)",
    ],
  },
  ezekiel: {
    lead: "Ezechiel byl kněz, kterého odvlekli do Babylónie, daleko od chrámu. Právě tam, u průplavu v cizí zemi, uviděl Boží slávu. Nejdřív musí říkat, že Jeruzalém padne. Když se to stane, obrátí se jeho řeč k naději: nové srdce, dobrý pastýř a kosti, které ožijí.",
    timeline: [
      { when: "597", what: "Ezechiel je s králem Jójakínem odveden do Babylónie", ref: "Ez 1,1-3" },
      { when: "593", what: "Vidění Boží slávy a povolání proroka", ref: "Ez 1–3" },
      { when: "587/586", what: "Pád Jeruzaléma. Zpráva o něm dorazí i k vyhnancům a prorok začne mluvit o obnově", ref: "Ez 33,21-22", turningPoint: true },
      { when: "573", what: "Vidění nového chrámu", ref: "Ez 40,1" },
      { when: "571", what: "Poslední datované proroctví", ref: "Ez 29,17" },
    ],
    speaker: "Ezechiel, syn Buzího, z kněžské rodiny.",
    audience: "Lidem odvedeným do Babylónie, kteří přišli o domov i chrám.",
    origin: [
      "Žádný jiný prorok neuvádí tolik přesných dat. Proto se dá jeho působení dobře zařadit, trvalo nejméně 22 let.",
      "Ezechiel nejen mluví, ale i předvádí: kreslí obležené město na cihlu, holí si vlasy, leží na boku. Když mu zemře žena, nesmí nad ní truchlit (Ez 24,15-24).",
      "Většina badatelů má za to, že jádro knihy pochází od Ezechiela a že ji doplňovali jeho pokračovatelé. Řecký překlad je o něco kratší než hebrejský text.",
    ],
    disputed: "Kolik z knihy napsal Ezechiel sám a co přidali jeho žáci. V první polovině 20. století ji někteří kladli do úplně jiné doby, dnes se většinou počítá s vyhnanstvím. Rok pádu Jeruzaléma se uvádí 587, nebo 586. Letopočty jsou před Kristem.",
    sources: [
      "Ez 1,1-3; 3,15; 4–5; 24,15-27; 29,17; 33,21-22; 40,1 (ČEP)",
      "Asbury Bible Commentary, 1992, Ezekiel: Historical Setting; Ezekiel’s Dates; Summary of Ezekiel’s Teachings",
      "Wikipedie: Book of Ezekiel (uvádí mj. W. Zimmerliho, 1969)",
    ],
  },
  mark: {
    lead: "Nejkratší evangelium a podle většiny badatelů i první, které vzniklo. Marek nevypráví o Ježíšově narození, začíná rovnou u Jordánu a spěchá ke kříži. Celou cestu se ptá: kdo to je? Učedníci to dlouho nechápou, utíkají a bojí se. A Ježíš s nimi přesto jde dál.",
    timeline: [
      { when: "asi 30–33", what: "Ježíš je v Jeruzalémě ukřižován. Učedníci začínají zvěstovat, že byl vzkříšen", ref: "Mk 15–16" },
      { when: "66–70", what: "Židovská válka proti Římu. Na jejím konci je zbořen jeruzalémský chrám", ref: "srov. Mk 13,1-2", turningPoint: true },
      { when: "asi 65–75", what: "Vzniká Markovo evangelium, možná v Římě", ref: "podle většiny badatelů" },
      { when: "potom", what: "Z Marka čerpají Matouš a Lukáš", ref: "podle většiny badatelů" },
      { when: "začátek 2. století", what: "Biskup Papias zapisuje, že Marek vycházel z Petrova kázání", ref: "Papias z Hierapole" },
    ],
    speakerLabel: "Kdo vypráví",
    speaker: "Autor se nejmenuje. Tradice myslí na Jana Marka, průvodce apoštola Petra.",
    audience: "Křesťanům mimo Palestinu, většinou z pohanů. Snad v Římě.",
    origin: [
      "Marek píše pro lidi, kteří neznají židovské zvyky ani aramejštinu. Proto vysvětluje mytí rukou (Mk 7,3-4) a překládá slova jako „Talitha kum“ (Mk 5,41) nebo „Effatha“ (Mk 7,34).",
      "Uprostřed knihy se příběh láme. Do té doby Ježíš hlavně uzdravuje a lidé se ptají, kdo to je. Petr odpoví: „Ty jsi Mesiáš“ (Mk 8,29) a Ježíš hned nato začne mluvit o utrpení.",
      "Ježíš často zakazuje o sobě mluvit. Badatelé tomu říkají mesiášské tajemství. Kdo Ježíš je, vysloví z lidí naplno až setník pod křížem (Mk 15,39).",
      "Nejstarší dochované řecké rukopisy, které tu kapitolu mají, končí veršem 16,8: ženy utíkají od hrobu a bojí se. Verše 9–20 jsou podle většiny badatelů pozdější dodatek. Dobré je to vědět, když se káže na Mk 16,15-20.",
    ],
    disputed: "Kdo evangelium napsal a kde. Vedle Říma se uvažuje i o Sýrii. Sporné je také, zda vzniklo těsně před zbořením chrámu v roce 70, nebo krátce po něm, někteří ho kladou už na začátek 60. let. A není jisté, zda Marek chtěl skončit právě veršem 16,8, i když si to většina dnešních badatelů myslí.",
    sources: [
      "Mk 1,1; 5,41; 7,3-4.34; 8,27-33; 13,1-14; 15,33-39; 16,1-20; Sk 12,12; 1Pt 5,13 (ČEP)",
      "Asbury Bible Commentary, 1992, Mark: The Occasion of the Gospel; Major Themes (datuje před rok 70)",
      "Wikipedie: Gospel of Mark (k autorství, dataci a stavbě, uvádí mj. H. Bondovou a R. T. France); Mark 16 (k závěru); Chronology of Jesus (k roku ukřižování)",
    ],
  },
};

export function getBookHistory(bookId: string): BookHistory | null {
  return BOOK_HISTORY[bookId] ?? null;
}
