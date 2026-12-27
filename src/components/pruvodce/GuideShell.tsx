"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import HomeHeader from "@/components/home/HomeHeader";
import WriteButton from "@/components/write/WriteButton";
import { phases } from "@/data/phases";
import { formatCzechDate, useSunday } from "@/hooks/useSunday";
import type { SundayMeta } from "@/lib/sunday-storage";
import BreathingScene from "./BreathingScene";
import { NewSundayDialog } from "./SundayLifecycle";
import s from "./guide.module.css";

const SHORT: Record<string, string> = { priprava: "Příprava", text: "Text", kazani: "Tvorba", prednes: "Přednes" };

const wave = `M0 10${"c22 0 38-10 60-10s38 10 60 10".repeat(20)}V16H0z`;

const subscribeNever = () => () => {};

interface GuideShellProps {
  season: { id: string; sentence: string };
  calendarSunday: SundayMeta | null;
  children: React.ReactNode;
}

/**
 * The world around the four phases: sky, light and water in the colour of the
 * season. The sun stands over the phase the reader is in; in the first one the
 * whole band is the breathing scene.
 */
export default function GuideShell({ season, calendarSunday, children }: GuideShellProps) {
  const { slug } = useParams<{ slug: string }>();
  const index = phases.findIndex((p) => p.slug === slug);
  const sunday = useSunday();
  // What is on the desk is known only in the browser; until then the calendar speaks.
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
  const [dialog, setDialog] = useState(false);

  if (index < 0) return children;

  const meta = (mounted && (sunday.meta ?? sunday.target)) || calendarSunday;
  const name = (mounted && sunday.entry?.sundayName) || meta?.name;
  const otherSunday = mounted && sunday.meta && sunday.target && sunday.meta.id !== sunday.target.id;

  const course = (
    <>
      <div className={s.waves} aria-hidden="true">
        <svg viewBox="0 0 2400 16">
          <path fill="currentColor" d={wave} />
        </svg>
      </div>
      <nav aria-label="Fáze přípravy">
        <ol className={s.steps}>
          {phases.map((p, i) => (
            <li key={p.slug}>
              <Link href={`/pruvodce/${p.slug}`} aria-current={i === index ? "step" : undefined}>
                <span>{SHORT[p.slug] ?? p.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );

  return (
    <div className={s.page} data-season={season.id}>
      <div className={s.band} data-guide-chrome>
        <div className={s.wrap} style={{ position: "relative", zIndex: 5 }}>
          <HomeHeader />
        </div>
        {index === 0 ? (
          <>
            <BreathingScene sundayName={name} />
            <div className={s.wrap}>
              <div className={s.course}>{course}</div>
            </div>
          </>
        ) : (
          <div className={s.wrap}>
            <div className={s.day}>
              <h1>{name}</h1>
              <p>
                {meta && meta.id !== "unknown" && formatCzechDate(meta.id)}
                {otherSunday && (
                  <button
                    type="button"
                    className={s.quiet}
                    onClick={() => (sunday.hasWork ? setDialog(true) : sunday.startNew(false))}
                  >
                    Nová neděle
                  </button>
                )}
              </p>
            </div>
            <div className={s.course} style={{ "--p": index + 1 } as React.CSSProperties}>
              <div className={s.sun} />
              {course}
            </div>
          </div>
        )}
      </div>

      {children}

      <footer className={s.footer} data-guide-chrome>
        <div className={s.wrap}>
          <p>Barva stránky se řídí církevním rokem. {season.sentence}</p>
          <nav aria-label="Další stránky">
            <Link href="/">Úvod</Link>
            <Link href="/metodika">Metodika</Link>
            <Link href="/o-projektu">O projektu</Link>
            <WriteButton />
          </nav>
        </div>
      </footer>
      {dialog && <NewSundayDialog onClose={() => setDialog(false)} />}
    </div>
  );
}
