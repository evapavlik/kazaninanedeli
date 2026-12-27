import Link from "next/link";
import HomeHeader from "@/components/home/HomeHeader";
import WriteButton from "@/components/write/WriteButton";
import s from "./page.module.css";

const wave = `M0 10${"c22 0 38-10 60-10s38 10 60 10".repeat(20)}V16H0z`;

export interface PageFrameProps {
  /** Without a sentence the footer does not explain the colour. */
  season: { id: string; sentence?: string };
  title: string;
  lead?: string;
  children: React.ReactNode;
}

/**
 * Everything that is not the home page or the guide: the same sky, light and
 * water, then rows with a name on the left and text to read on the right.
 * Knows nothing about the server, so error.tsx can use it too; pages that can
 * should use Page, which picks the season.
 */
export default function PageFrame({ season, title, lead, children }: PageFrameProps) {
  return (
    <div className={s.page} data-season={season.id}>
      <div className={s.band}>
        <div className={s.sun} />
        <div className={s.wrap}>
          <HomeHeader />
          <div className={s.head}>
            <h1>{title}</h1>
            {lead && <p>{lead}</p>}
          </div>
        </div>
        <div className={s.water} aria-hidden="true">
          <svg viewBox="0 0 2400 16">
            <path fill="currentColor" d={wave} />
          </svg>
        </div>
      </div>

      <div className={`${s.wrap} ${s.body}`}>{children}</div>

      <footer className={s.footer}>
        <div className={s.wrap}>
          <p>{season.sentence && `Barva stránky se řídí církevním rokem. ${season.sentence}`}</p>
          <nav aria-label="Další stránky">
            <Link href="/">Úvod</Link>
            <Link href="/metodika">Metodika</Link>
            <Link href="/zdroje">Zdroje</Link>
            <Link href="/o-projektu">O projektu</Link>
            <WriteButton />
          </nav>
        </div>
      </footer>
    </div>
  );
}

interface RowProps {
  /** What the row is about; a heading unless `plain`. */
  name?: React.ReactNode;
  plain?: boolean;
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export function Row({ name, plain, id, className = "", children }: RowProps) {
  return (
    <section id={id} className={`${s.row} ${className}`}>
      {name && !plain ? <h2>{name}</h2> : <div className={s.aside}>{name}</div>}
      <div>{children}</div>
    </section>
  );
}
