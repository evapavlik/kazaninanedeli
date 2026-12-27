"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { phases } from "@/data/phases";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import s from "./guide.module.css";

const INHALE = 4;
const HOLD = 2;
const EXHALE = 6;
const CYCLES = 3;

type BreathPhase = "inhale" | "hold" | "exhale";
type PictureId = "spirit" | "wings" | "parting";

const LABEL: Record<BreathPhase, string> = { inhale: "Nádech", hold: "Zadrž", exhale: "Výdech" };

/**
 * Breath, wind and Spirit are one word in the Bible, ruach. The practice is
 * not a borrowed wellness technique here; it is the picture itself.
 */
const PICTURES: { id: PictureId; label: string; verse: string; source: string }[] = [
  {
    id: "spirit",
    label: "Duch nad vodami",
    verse: "„Země byla pustá a prázdná… a duch Boží se vznášel nad vodami.“",
    source: "Genesis 1,2",
  },
  {
    id: "wings",
    label: "Holubice",
    verse: "„Spatřil Ducha Božího, jak sestupuje jako holubice a přichází na něho.“",
    source: "Matouš 3,16",
  },
  {
    id: "parting",
    label: "Voda se rozestoupí",
    verse: "„Vody se rozestoupily a Izraelci šli prostředkem moře po suchu.“",
    source: "Exodus 14,21–22",
  },
];

/** Breathing is the guide's own prayer step, so finishing it ticks that box. */
function tickPrayerStep() {
  const PRAYER_STEP = 1;
  const { slug, flow } = phases[0].subSteps[0];
  const key = `kazani-flow-${slug}`;
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    const checked = flow.map((_, i) => Array.isArray(stored) && Boolean(stored[i]));
    if (checked[PRAYER_STEP]) return;
    checked[PRAYER_STEP] = true;
    window.localStorage.setItem(key, JSON.stringify(checked));
    window.dispatchEvent(new CustomEvent("kazani:local-storage", { detail: { key } }));
  } catch {
    // A blocked or full localStorage must not break the practice.
  }
}

/** Phase one: before the text opens, the reader breathes with a picture from Scripture. */
export default function BreathingScene({ sundayName }: { sundayName?: string }) {
  const router = useRouter();
  const [picture, setPicture] = useLocalStorage<PictureId>("kazani-breath-symbol", "spirit");
  const [phase, setPhase] = useState<BreathPhase | null>(null);
  const [cycle, setCycle] = useState(0);
  const [done, setDone] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode; filter: BiquadFilterNode } | null>(null);

  /** Shape the wind to the breath: it draws near on the in-breath, recedes on the out. */
  const shapeSound = useCallback((p: BreathPhase) => {
    const a = audioRef.current;
    if (!a) return;
    const t = a.ctx.currentTime;
    const g = a.gain.gain;
    const f = a.filter.frequency;
    g.cancelScheduledValues(t);
    f.cancelScheduledValues(t);
    g.setValueAtTime(Math.max(g.value, 0.0001), t);
    f.setValueAtTime(f.value, t);
    if (p === "inhale") {
      g.linearRampToValueAtTime(0.16, t + INHALE);
      f.linearRampToValueAtTime(1150, t + INHALE);
    } else if (p === "hold") {
      g.linearRampToValueAtTime(0.13, t + HOLD);
    } else {
      g.linearRampToValueAtTime(0.035, t + EXHALE);
      f.linearRampToValueAtTime(380, t + EXHALE);
    }
  }, []);

  const stopSound = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    a.gain.gain.linearRampToValueAtTime(0.0001, a.ctx.currentTime + 0.5);
    const ctx = a.ctx;
    audioRef.current = null;
    setTimeout(() => ctx.close().catch(() => {}), 700);
  }, []);

  const startSound = useCallback(() => {
    // Generated in the browser — no audio file. Integrated white noise reads as
    // wind/surf once filtered; ruach is wind and Spirit and breath at once.
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctor();
    const len = ctx.sampleRate * 5;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
    audioRef.current = { ctx, gain, filter };
  }, []);

  const toggleSound = () => {
    if (soundOn) {
      stopSound();
      setSoundOn(false);
    } else {
      startSound();
      setSoundOn(true);
      shapeSound(phase ?? "exhale");
    }
  };

  const finish = (completed: boolean) => {
    clearTimeout(timer.current);
    setPhase(null);
    setDone(true);
    stopSound();
    setSoundOn(false);
    if (completed) tickPrayerStep();
  };

  const breathe = (p: BreathPhase, n: number) => {
    if (n > CYCLES) return finish(true);
    setPhase(p);
    setCycle(n);
    shapeSound(p);
    const [next, seconds]: [BreathPhase, number] =
      p === "inhale" ? ["hold", INHALE] : p === "hold" ? ["exhale", HOLD] : ["inhale", EXHALE];
    timer.current = setTimeout(() => breathe(next, p === "exhale" ? n + 1 : n), seconds * 1000);
  };

  const start = () => {
    setDone(false);
    breathe("inhale", 1);
  };

  // Leaving the phase stops both the clock and the wind.
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      audioRef.current?.ctx.close().catch(() => {});
      audioRef.current = null;
    },
    []
  );

  const current = PICTURES.find((p) => p.id === picture) ?? PICTURES[0];
  const wind = (className: string) => (
    <button type="button" className={className} aria-pressed={soundOn} onClick={toggleSound}>
      {soundOn ? "Vypnout vítr" : "Zapnout vítr"}
    </button>
  );

  return (
    <div
      className={`${s.calm} ${phase === "inhale" || phase === "hold" ? s.in : ""}`}
      data-breathing={phase ? "" : undefined}
      style={{ "--t": phase === "exhale" ? `${EXHALE}s` : `${INHALE}s` } as React.CSSProperties}
    >
      <Scene id={current.id} />
      <div className={`${s.wrap} ${s.calmText}`}>
        <div aria-live="polite">
          {phase ? (
            <h1>{LABEL[phase]}</h1>
          ) : done ? (
            <>
              <h1>Ztišení máš za sebou.</h1>
              <p className={s.verse}>Teď tě čeká text{sundayName ? `: ${sundayName}.` : "."}</p>
            </>
          ) : (
            <>
              <h1>Než otevřeš text, na chvíli se ztiš.</h1>
              <p className={s.verse}>{current.verse}</p>
              <p className={s.src}>{current.source}</p>
            </>
          )}
        </div>
        {phase && (
          <>
            <p className={s.verse}>{`${cycle}. cyklus ze ${CYCLES}`}</p>
            <div className={s.runOps}>
              {wind(s.quiet)}
              <button type="button" className={s.quiet} onClick={() => finish(false)}>
                Přeskočit
              </button>
            </div>
          </>
        )}
      </div>

      {!phase && (
        <div className={s.pics}>
          {done ? (
            <>
              <p>
                <button type="button" className={s.start} onClick={() => router.push("/pruvodce/text")}>
                  Otevřít text
                </button>
              </p>
              <button type="button" className={s.quiet} onClick={start}>
                Dýchat ještě jednou
              </button>
            </>
          ) : (
            <>
              <p>
                <button type="button" className={s.start} onClick={start}>
                  Dýchat, tři klidné cykly
                </button>
              </p>
              {PICTURES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={s.pic}
                  aria-pressed={p.id === current.id}
                  onClick={() => setPicture(p.id)}
                >
                  {p.label}
                </button>
              ))}
              {wind(s.pic)}
            </>
          )}
        </div>
      )}
    </div>
  );
}

const sea = `M-1200 384${"c22 0 38-12 60-12s38 12 60 12".repeat(30)}V900H-1200z`;
const walkers: [number, number, number][] = [
  [596, 394, 0.45],
  [575, 420, 0.7],
  [620, 434, 0.9],
  [556, 470, 1.2],
];

function Scene({ id }: { id: PictureId }) {
  const light = (
    <>
      <circle className={s.fLit} cx="600" cy="330" r="190" opacity=".14" />
      <circle className={s.fLit} cx="600" cy="330" r="140" opacity=".26" />
      <circle className={s.fLit} cx="600" cy="330" r="96" />
    </>
  );
  return (
    <svg className={s.scene} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {id === "spirit" && (
        <>
          <g className={`${s.b} ${s.orb}`}>{light}</g>
          <path className={s.fWat} d={sea} />
        </>
      )}
      {id === "wings" && (
        <>
          {light}
          <path className={s.fWat} d={sea} />
          <g className={`${s.b} ${s.dove}`}>
            <g transform="translate(456 206) scale(1.4)" fill="#fff" stroke="#46616f" strokeWidth="1.3" strokeLinejoin="round">
              <path d="M136 84 194 64q-7 11 0 20-9 6-3 17l-51 3z" />
              <path className={`${s.b} ${s.wing}`} d="M104 88c4-26 22-46 48-56q-6 10-1 16-13 5-8 12-14 4-9 11-16 5-30 17z" opacity=".9" />
              <ellipse cx="103" cy="92" rx="44" ry="21" transform="rotate(-10 103 92)" />
              <circle cx="58" cy="74" r="12" />
              <path d="M48 73 32 79l16 4z" fill="#8a6d38" stroke="none" />
              <circle cx="55" cy="70" r="1.8" fill="#1b2026" stroke="none" />
              <path className={`${s.b} ${s.wing}`} d="M100 86c4-34 26-60 60-70q-8 13-2 20-15 6-9 14-16 5-10 13-18 6-12 14-19 4-27 9z" />
            </g>
          </g>
        </>
      )}
      {id === "parting" && (
        <>
          {light}
          <path className={s.fLit} d="M-600 380h2400v520H-600z" />
          <g className={`${s.b} ${s.walk} ${s.fDep}`}>
            {walkers.map(([x, y, k]) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
                <circle cx="8" cy="0" r="6" />
                <rect y="8" width="16" height="32" rx="8" />
              </g>
            ))}
          </g>
          <path className={`${s.b} ${s.wl} ${s.fWat}`} d="M-1800 380H600V900H-1800z" />
          <path className={`${s.b} ${s.wr} ${s.fWat}`} d="M600 380h2400v520H600z" />
        </>
      )}
    </svg>
  );
}
