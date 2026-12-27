import Link from "next/link";
import type { Metadata } from "next";
import Page from "@/components/page/Page";
import { Row } from "@/components/page/PageFrame";
import s from "@/components/page/page.module.css";

const concepts: [string, string][] = [
  ["Hermeneutický kruh", "porozumění celku závisí na porozumění částem a naopak"],
  ["Předporozumění", "uvědomění si vlastního horizontu jako vstupní brány k textu"],
  ["Splývání horizontů (Gadamer)", "setkání světa textu se světem čtenáře"],
  ["Porozumění jako sebeporozumění (Ricoeur)", "text nás proměňuje"],
  ["Cizost starých textů", "respekt k historické vzdálenosti"],
  ["Intertextualita", "biblické texty existují v síti vzájemných odkazů"],
];

interface Ucel {
  title: string;
  subtitle?: string;
  body: string;
}

const ucely: Ucel[] = [
  {
    title: "Pastorační",
    subtitle: "poimenické",
    body: "Vést posluchače z jeho hříchů, krizí, válek a starostí k Bohu. Útěcha, povzbuzení, doprovázení.",
  },
  {
    title: "Napravující",
    subtitle: "kázeňské",
    body: "Ukázat Boží měřítko pro lidský život — ne moralizovat, ale volat zpět k tomu, co je živé a pravdivé.",
  },
  {
    title: "Věroučné",
    body: "Učit víře církve — tak, jak je společně vyznávána. Není to prostor pro soukromé mínění kazatele.",
  },
  {
    title: "Pro obec",
    body: "Stmelovat společenství. Prohlubovat vzájemnost obce vírou, nadějí i konkrétní láskou jeden k druhému.",
  },
  {
    title: "Misijní",
    subtitle: "evangelizační",
    body: "Zvát k víře v Krista. Oslovovat ty, kteří hledají, a obnovovat první lásku u věřících.",
  },
];

const liturgieItems: { label: string; highlight?: boolean }[] = [
  { label: "Píseň" },
  { label: "Pozdrav a vstupní modlitba" },
  { label: "Doznání hříchu a vin" },
  { label: "Píseň" },
  { label: "Vstupní čtení (zpravidla SZ)" },
  { label: "Tužby s Kyrie" },
  { label: "Zvěstování" },
  { label: "Epištola" },
  { label: "Blahoslavenství" },
  { label: "Evangelium" },
  { label: "Kázání", highlight: true },
  { label: "Vyznání víry (Krédo)" },
  { label: "Píseň" },
  { label: "Obětování…" },
];

export const metadata: Metadata = {
  title: "Metodika",
  description: "Teoretické pozadí průvodce přípravou kázání — hermeneutika, zahraniční přístupy, inspirace.",
};

export default function MetodikaPage() {
  return (
    <Page
      title="Metodika"
      lead="Průvodce stojí na třech pilířích: hermeneutické tradici, osvědčených zahraničních metodách a praktických zkušenostech z kazatelské praxe."
    >
      <Row name="Hermeneutická tradice">
        <p>
          Teoretickým základem průvodce je dílo Petra Pokorného <em>Hermeneutika jako teorie porozumění</em> (Vyšehrad,
          2005). Pokorný představuje hermeneutiku jako umění porozumění textům — od základních principů (hermeneutický
          kruh, předporozumění) přes metody interpretace (filologická, historicko-kritická, synchronní, rétorická) až po
          praktický výklad.
        </p>
        <p>Klíčové koncepty, které průvodce přebírá:</p>
        <ul>
          {concepts.map(([name, meaning]) => (
            <li key={name}>
              <b>{name}</b> — {meaning}
            </li>
          ))}
        </ul>
      </Row>

      <Row name="Zahraniční metody přípravy kázání">
        <h3>Evangelické přístupy</h3>
        <p>Evangelické církve vyvinuly řadu systematických metod přípravy kázání. Průvodce čerpá zejména z:</p>
        <ul>
          <li>
            <b>Ramesh Richard</b> — 7 kroků přípravy expozičního kázání
          </li>
          <li>
            <b>Haddon Robinson</b> — 10 fází od textu ke kázání
          </li>
          <li>
            <b>Bryan Chapell</b> — kristocentrické kázání s důrazem na FCF (Fallen Condition Focus)
          </li>
        </ul>
        <h3>Anglikánská tradice</h3>
        <p>
          Anglikánské církve kladou důraz na formální vzdělávání kazatelů (Licensed Lay Minister programy) a na zasazení
          kázání do liturgického kontextu. Inspirativní je zejména struktura kurzu „First Time Preacher“ diecéze
          Southwell: <em>Proč kážeme?</em> → <em>Co kážeme?</em> → <em>Jak kážeme?</em>
        </p>
      </Row>

      <Row name="Inspirace z Logos Bible Software">
        <p>
          UX design průvodce se inspiruje aplikací Logos Bible Software — profesionálním nástrojem pro práci s biblickým
          textem. Přebíráme zejména koncept <b>workflow systému</b> (krokový postup s jasným vizuálním průchodem),{" "}
          <b>kontextových panelů</b> (teorie dostupná, ale nenutící se) a do budoucna <b>anotačního nástroje</b> pro
          práci přímo s textem.
        </p>
      </Row>

      <Row name="K čemu má kázání vést" id="ucely">
        <p>
          Teolog <b>Otto Rutrle</b>, který položil základy homiletiky v CČSH, rozlišuje pět účelů, které kázání může
          mít. Pomáhá si před přípravou říct: <em>Který z nich je dnes ten hlavní?</em>
        </p>
        <dl>
          {ucely.map((ucel) => (
            <div key={ucel.title}>
              <dt>
                {ucel.title}
                {ucel.subtitle && <small>{ucel.subtitle}</small>}
              </dt>
              <dd>{ucel.body}</dd>
            </div>
          ))}
        </dl>
        <p>
          <b>Nemusí to být jen jeden.</b> Většina kázání nese víc účelů zároveň. Ale často se vyplatí vědět, který je
          hlavní, a podle toho volit důraz.
        </p>
      </Row>

      <Row name="Kam kázání v bohoslužbě patří" id="liturgie">
        <ol className={s.service}>
          {liturgieItems.map((item, index) => (
            <li key={`${item.label}-${index}`} className={item.highlight ? s.here : undefined}>
              {item.label}
            </li>
          ))}
        </ol>
        <h3>Mezi evangeliem a Krédem</h3>
        <p>
          V <em>První liturgii podle patriarchy Farského</em> přichází kázání hned po evangeliu a ještě před vyznáním
          víry. Není to náhoda.
        </p>
        <p>
          Kázání je <b>zpřítomnění Krista slovem</b>, které předchází zpřítomnění v eucharistii. Obec slyší Boží slovo,
          pak ho vyznává jako své a pak ho žije v obětování a přijímání.
        </p>
        <p>
          I. řádný sněm CČS(H) v roce 1931 pojmenoval čtyři podstatné úkony bohoslužby. <b>Čtení z Písem s výkladem</b>{" "}
          je první z nich.
        </p>
      </Row>

      <Row>
        <Link href="/pruvodce/priprava" className={s.btn}>
          Začít průvodce
        </Link>
      </Row>
    </Page>
  );
}
