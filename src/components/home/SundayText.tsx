"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { annotationCategories, type CategoryId } from "@/data/annotation-categories";
import { homeExamples } from "@/data/home-examples";
import { useAnnotations } from "@/hooks/useAnnotations";
import type { HomeSunday } from "@/lib/home-sunday";
import {
  SUNDAY_KEY,
  annotationsKey,
  clearWorking,
  hasWork,
  readingSlotKey,
  type ReadingSlot,
  type SundayMeta,
} from "@/lib/sunday-storage";
import StartLink from "./StartLink";
import s from "./home.module.css";

/** Where the excerpt ends: whole sentences, roughly three to five lines. */
function excerptEnd(text: string): number {
  let end = 0;
  for (const m of text.matchAll(/[.!?…]+[“‘"']*(?=\s|$)/g)) {
    const next = m.index + m[0].length;
    if (end && next > 240) break;
    end = next;
    if (end >= 150) break;
  }
  if (end && end <= 320) return end;
  const cut = text.lastIndexOf(" ", 240);
  return text.length <= 320 ? text.length : cut;
}

function readJson<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as T | null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("kazani:local-storage", { detail: { key } }));
}

/**
 * How the browser's stored preparation relates to the Sunday on the page:
 * - "same": this reading is already on the desk, so its text and marks are used;
 * - "free": nothing in the way, the first mark puts the reading on the desk;
 * - "busy": another Sunday or another text is on the desk — only show the reading.
 */
type Desk = { state: "same"; text: string } | { state: "free" } | { state: "busy" };

function readDesk(sunday: HomeSunday): Desk {
  const meta = readJson<SundayMeta>(SUNDAY_KEY);
  const slot = readJson<ReadingSlot>(readingSlotKey(sunday.readingKey));
  if (slot?.source === "custom" && slot.text) return { state: "busy" };
  if (!hasWork()) {
    return slot?.text && slot.reference === sunday.reference ? { state: "same", text: slot.text } : { state: "free" };
  }
  if (meta?.id !== sunday.meta.id) return { state: "busy" };
  if (!slot?.text) return { state: "free" };
  return slot.reference === sunday.reference ? { state: "same", text: slot.text } : { state: "busy" };
}

interface Pending {
  start: number;
  end: number;
  left: number;
  top: number;
}

export default function SundayText({ sunday }: { sunday: HomeSunday }) {
  const [desk, setDesk] = useState<Desk | null>(null);
  useEffect(() => {
    const update = () => setDesk(readDesk(sunday));
    update();
    window.addEventListener("kazani:local-storage", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("kazani:local-storage", update);
      window.removeEventListener("storage", update);
    };
  }, [sunday]);

  const text = (desk?.state === "same" ? desk.text : sunday.text) ?? "";
  const end = useMemo(() => excerptEnd(text), [text]);
  const canMark = desk?.state === "same" || desk?.state === "free";

  const { annotations, addAnnotation, removeAnnotation, updateNote } = useAnnotations(
    text,
    annotationsKey(sunday.readingKey)
  );
  const marks = useMemo(
    () => (desk?.state === "same" ? annotations.filter((a) => a.endIndex <= end) : []),
    [annotations, desk, end]
  );

  // Sample notes show what this is about until the first own one. They are only
  // drawn here: nothing of them is stored, so none can reach the notebook.
  const examples = useMemo(() => {
    if (desk?.state === "busy" || (desk?.state === "same" && annotations.length > 0)) return [];
    return (homeExamples[sunday.meta.sundayId] ?? []).flatMap((x, i) => {
      const startIndex = text.indexOf(x.quote);
      const endIndex = startIndex + x.quote.length;
      return startIndex < 0 || endIndex > end ? [] : [{ ...x, id: `example-${i}`, startIndex, endIndex }];
    });
  }, [annotations.length, desk, end, sunday.meta.sundayId, text]);
  const highlighted = marks.length > 0 ? marks : examples;

  const words = useMemo(
    () => [...text.slice(0, end).matchAll(/\S+/g)].map((m) => ({ text: m[0], start: m.index, end: m.index + m[0].length })),
    [text, end]
  );

  const boxRef = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [fresh, setFresh] = useState<number | null>(null);

  const open = useCallback(
    (first: number, last: number) => {
      const box = boxRef.current;
      if (!box) return;
      const start = words[first].start;
      // The mark is the words, not the comma or full stop after them.
      const raw = text.slice(start, words[last].end);
      const stop = start + (raw.replace(/[.,;:!?“”‘’"]+$/, "").length || raw.length);
      const hit = marks.find((a) => a.startIndex < stop && a.endIndex > start);
      if (hit) {
        setPending(null);
        setActive(hit.id);
        return;
      }
      const at = (i: number) => box.querySelector(`[data-w="${i}"]`)!.getBoundingClientRect();
      const [a, b, frame] = [at(first), at(last), box.getBoundingClientRect()];
      const HEIGHT = 108;
      const WIDTH = 288;
      const below = b.bottom + HEIGHT + 16 < window.innerHeight;
      setPending({
        start,
        end: stop,
        left: Math.max(0, Math.min(a.left - frame.left, frame.width - WIDTH)),
        top: below ? b.bottom - frame.top + 8 : a.top - frame.top - HEIGHT - 8,
      });
    },
    [marks, text, words]
  );

  // Dragging with a mouse and long-pressing on a phone both end in
  // `selectionchange`; wait until the selection settles.
  useEffect(() => {
    if (!canMark) return;
    let timer: ReturnType<typeof setTimeout>;
    const onChange = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const sel = window.getSelection();
        const box = boxRef.current;
        if (!sel || sel.isCollapsed || !box || !sel.anchorNode || !box.contains(sel.anchorNode)) return;
        const picked = [...box.querySelectorAll<HTMLElement>("[data-w]")]
          .filter((w) => sel.containsNode(w, true))
          .map((w) => Number(w.dataset.w));
        if (picked.length) open(picked[0], picked[picked.length - 1]);
      }, 250);
    };
    document.addEventListener("selectionchange", onChange);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", onChange);
    };
  }, [canMark, open]);

  useEffect(() => {
    if (!pending) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest("[data-picker]")) setPending(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPending(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [pending]);

  const onWordClick = (e: React.MouseEvent) => {
    const w = (e.target as Element).closest<HTMLElement>("[data-w]");
    if (!w || !canMark || !window.getSelection()?.isCollapsed) return;
    open(Number(w.dataset.w), Number(w.dataset.w));
  };

  const choose = (category: CategoryId) => {
    if (!pending) return;
    if (desk?.state === "free") {
      // The first mark starts the preparation. Without any work, whatever is
      // stored are readings left over from a Sunday nobody prepared.
      if (!hasWork()) clearWorking();
      writeJson(SUNDAY_KEY, sunday.meta);
      writeJson(readingSlotKey(sunday.readingKey), { reference: sunday.reference, text, source: "cep" });
    }
    addAnnotation(pending.start, pending.end, text.slice(pending.start, pending.end), category);
    setFresh(pending.start);
    setPending(null);
    window.getSelection()?.removeAllRanges();
  };

  const renderWord = (i: number) => (
    <span
      key={i}
      data-w={i}
      className={pending && words[i].start < pending.end && words[i].end > pending.start ? s.picked : undefined}
    >
      {words[i].text}
    </span>
  );

  const pieces: React.ReactNode[] = [];
  for (let i = 0; i < words.length; ) {
    const mark = highlighted.find((a) => a.startIndex < words[i].end && a.endIndex > words[i].start);
    if (!mark) {
      pieces.push(renderWord(i), " ");
      i++;
      continue;
    }
    const inside: React.ReactNode[] = [];
    const from = i;
    while (i < words.length && words[i].start < mark.endIndex) {
      if (inside.length) inside.push(" ");
      inside.push(renderWord(i));
      i++;
    }
    pieces.push(
      <mark
        key={`m${from}`}
        data-cat={mark.category}
        className={`${s.mark} ${active === mark.id ? s.markOn : ""}`}
        onPointerEnter={() => setActive(mark.id)}
        onPointerLeave={() => setActive(null)}
      >
        {inside}
      </mark>,
      " "
    );
  }

  const shortLabel = `${sunday.readingLabel}, ${sunday.reference}`;

  return (
    <section className={s.text}>
      <div className={s.wrap}>
        <div className={s.sunday}>
          <h2>
            {sunday.meta.name}, {sunday.date}
          </h2>
          <span>{text ? `${shortLabel}, ČEP` : shortLabel}</span>
          <StartLink className={s.btn} />
        </div>
        {text && (
          <div className={s.cols}>
            <div>
              <div ref={boxRef} className={`${s.scripture} ${canMark ? s.markable : ""}`} onClick={onWordClick}>
                {pieces}
                {end < text.length && !/[.!?…][“‘"']*$/.test(text.slice(0, end)) && "…"}
                {pending && (
                  <div data-picker role="group" aria-label="Čím tě to zastavilo?" className={s.picker} style={{ left: pending.left, top: pending.top }}>
                    {annotationCategories.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        data-cat={c.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          choose(c.id);
                        }}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className={s.go}>
                <StartLink className={s.btn} />
                <Link href="/pruvodce/ukazka" className={s.quiet}>
                  Prohlédnout hotovou ukázku
                </Link>
              </div>
            </div>
            <div>
              {desk?.state === "busy" ? (
                <p className={s.hint}>Máš rozdělanou jinou přípravu. K tomuto textu se dostaneš v průvodci.</p>
              ) : (
                <p className={s.hint}>
                  <b>Zkus to.</b> Vyber v textu slovo, které tě zastaví, nebo označ kus věty. Z poznámek pak složíš
                  kázání.
                </p>
              )}
              {desk?.state !== "busy" && marks.length === 0 && examples.length === 0 && (
                <ul className={s.legend}>
                  {annotationCategories.map((c) => (
                    <li key={c.id} data-cat={c.id}>
                      <b>{c.name}</b>
                      <span>{c.hint}</span>
                    </li>
                  ))}
                </ul>
              )}
              {examples.map((x) => (
                <div
                  key={x.id}
                  data-cat={x.category}
                  className={`${s.bubble} ${active === x.id ? s.bubbleOn : ""}`}
                  onPointerEnter={() => setActive(x.id)}
                  onPointerLeave={() => setActive(null)}
                >
                  <div className={s.tag}>
                    <b>{annotationCategories.find((c) => c.id === x.category)?.name}</b>
                    <span>Ukázka</span>
                  </div>
                  <h3>{x.quote}</h3>
                  <p>{x.note}</p>
                </div>
              ))}
              {marks.map((a) => (
                <div
                  key={a.id}
                  data-cat={a.category}
                  className={`${s.bubble} ${active === a.id ? s.bubbleOn : ""}`}
                  onPointerEnter={() => setActive(a.id)}
                  onPointerLeave={() => setActive(null)}
                >
                  <div className={s.tag}>
                    <b>{annotationCategories.find((c) => c.id === a.category)?.name}</b>
                    <span>{shortLabel}</span>
                  </div>
                  <h3>{a.selectedText}</h3>
                  <textarea
                    rows={2}
                    aria-label={`Poznámka k „${a.selectedText}“`}
                    placeholder="Co tě na tom zastavilo?"
                    value={a.note}
                    onChange={(e) => updateNote(a.id, e.target.value)}
                    ref={(el) => {
                      if (el && fresh === a.startIndex) {
                        el.focus({ preventScroll: window.innerWidth > 960 });
                        setFresh(null);
                      }
                    }}
                  />
                  <button type="button" onClick={() => removeAnnotation(a.id)}>
                    Smazat
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
