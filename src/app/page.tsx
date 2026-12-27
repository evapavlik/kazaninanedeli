import type { StaticImageData } from "next/image";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import HomeHeader from "@/components/home/HomeHeader";
import PhaseArt from "@/components/home/PhaseArt";
import StartLink from "@/components/home/StartLink";
import SundayText from "@/components/home/SundayText";
import WriteButton from "@/components/write/WriteButton";
import s from "@/components/home/home.module.css";
import { phases } from "@/data/phases";
import { getHomeSeason, getHomeSunday } from "@/lib/home-sunday";
import farsky from "../../public/karel-farsky.png";
import kovar from "../../public/frantisek-kovar.jpg";
import trtik from "../../public/zdenek-trtik.jpg";

interface Voice {
  name: string;
  role: string;
  photo: StaticImageData;
  alt: string;
  quote: string;
  source: string;
  takeaway: string;
}

// Quotes are verbatim from Liguš / Butta / Kolář (2014), p. 153 and 158–159.
const voices: Voice[] = [
  {
    name: "Karel Farský",
    role: "I. patriarcha CČSH, 1880–1927",
    photo: farsky,
    alt: "Portrét Karla Farského",
    quote:
      "Našim kazatelům se nutno vrátit k ‚prameni vody živé‘, otevřít tyto živé prameny v sobě samých.",
    source: "Postily, 1952 (texty z let 1921–1924)",
    takeaway:
      "Vrátit se k Bibli. Ne jen ji přečíst, ale nechat ji promluvit. Pramen, ze kterého čerpáš pro druhé, musí být živý v tobě.",
  },
  {
    name: "František Kovář",
    role: "Biskup, novozákonní teolog, 1888–1969",
    photo: kovar,
    alt: "Portrét Františka Kováře",
    quote: "V kazateli slova Božího oslovuje Kristus, ano Bůh sám, člověka k jeho spáse.",
    source: "Kázání Božího slova, Náboženská revue, 1943",
    takeaway:
      "Nekážeš ze sebe. Tvoje slova jsou místo, skrze které mluví Kristus. To je úleva i důvod k pokoře.",
  },
  {
    name: "Zdeněk Trtík",
    role: "Systematický teolog, 1914–1983",
    photo: trtik,
    alt: "Portrét Zdeňka Trtíka",
    quote:
      "Kázání překládá starobylé texty Bible do zkušeností a myšlenkových obzorů přítomnosti, a tak otvírá Božímu slovu cestu do životních situací a problémů dnešního člověka.",
    source: "Boží slovo čili zjevení, Theologická revue",
    takeaway:
      "Překladatelsky. Z jejich světa do našeho. Stará kniha má co říct dnešnímu člověku a tvoje práce je tu cestu otevřít.",
  },
];

const wave = `M0 12${"c22 0 38 14 60 14s38-14 60-14".repeat(24)}V86H0z`;

export default async function Home() {
  // The page depends on today's date, so it is rendered for every visit.
  await connection();
  const sunday = await getHomeSunday();
  const season = getHomeSeason();

  return (
    <div className={s.page} data-season={season.id}>
      <section className={s.scene}>
        <div className={s.glow} />
        <div className={s.wrap}>
          <HomeHeader />
          <div className={s.hero}>
            <h1>„V kázání se zpřítomňuje Kristus.“</h1>
            <p className={s.by}>František Kovář, biskup a novozákonní teolog, 1943</p>
            <p className={s.lead}>
              Odvážná věta. Přesně takhle ale viděli kázání zakladatelé Církve československé husitské. Pojď se krok za
              krokem připravit na to svoje.
            </p>
            <StartLink className={s.btn} />
          </div>
        </div>
        <div className={s.sea} aria-hidden="true">
          <svg preserveAspectRatio="none" viewBox="0 0 2400 86">
            <path fill="currentColor" d={wave} />
          </svg>
          <i />
          <i />
          <i />
        </div>
      </section>

      {sunday && <SundayText sunday={sunday} />}

      <section className={s.phases}>
        <div className={s.wrap}>
          <h2>Čtyři kroky k nedělnímu kázání</h2>
          <p className={s.phasesLead}>
            Dohromady necelé tři hodiny. Můžeš je projít najednou, nebo si je rozložit do celého týdne.
          </p>
          <ol className={s.four}>
            {phases.map((phase) => (
              <li key={phase.slug}>
                <Link href={`/pruvodce/${phase.slug}`}>
                  <PhaseArt slug={phase.slug} />
                  <div>
                    <h3>{phase.title}</h3>
                    <p>{phase.subtitle}</p>
                    <p>{`asi ${phase.estimatedMinutes}\u00A0minut`}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={s.voices}>
        <div className={s.wrap}>
          <h2>Co nám předali Farský, Kovář a Trtík</h2>
          <div className={s.three}>
            {voices.map((v) => (
              <div key={v.name}>
                <div className={s.who}>
                  <Image src={v.photo} alt={v.alt} width={168} />
                  <div>
                    <b>{v.name}</b>
                    <span>{v.role}</span>
                  </div>
                </div>
                <blockquote>„{v.quote}“</blockquote>
                <cite>{v.source}</cite>
                <p className={s.take}>{v.takeaway}</p>
              </div>
            ))}
          </div>
          <p className={s.more}>
            <Link href="/metodika#ucely" className={s.quiet}>
              K čemu má kázání vést a kam v bohoslužbě patří
            </Link>
          </p>
        </div>
      </section>

      <footer className={s.footer}>
        <div className={s.wrap}>
          <p>
            Barva stránky se řídí církevním rokem. {season.sentence} Aplikace je ve{" "}
            <Link href="/o-projektu">zkušebním provozu</Link>. Něco ti chybí?{" "}
            <WriteButton />.
          </p>
          <p>
            Texty vycházejí z monografie <Link href="/zdroje">Liguš / Butta / Kolář: Kazatelství v kontextu tradice a přítomnosti</Link>{" "}
            (HTF UK, 2014).
          </p>
        </div>
      </footer>
    </div>
  );
}
