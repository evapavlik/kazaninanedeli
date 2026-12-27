"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Bubble } from "@/hooks/useBubbles";
import { useDesk } from "@/hooks/useDesk";
import type { SermonArtifacts } from "@/hooks/useSermonArtifacts";
import { useSunday } from "@/hooks/useSunday";
import {
  applyPlaces,
  composeRequest,
  deskText,
  newId,
  noteBlock,
  ownBlock,
  splitPlaces,
  type DeskBlock,
  type DeskSource,
} from "@/lib/desk";
import { readingSlotKey, type ReadingSlot } from "@/lib/sunday-storage";
import FeedbackCard from "./FeedbackCard";
import GrowTextarea from "./GrowTextarea";
import MirrorCard from "./MirrorCard";
import ReviseCard from "./ReviseCard";
import { readStream } from "./TermAnswer";
import guide from "./guide.module.css";
import s from "./notebook.module.css";

interface NotebookProps {
  open: boolean;
  onClose: () => void;
  artifacts: SermonArtifacts;
  onSermonChange: (text: string) => void;
  bubbles: Bubble[];
  usedIds: Set<string>;
  onRestore: (id: string) => void;
}

const ALL = "Vše";
const BUBBLE_TYPE = "text/x-kazani-note";
const BLOCK_TYPE = "text/x-kazani-block";

const toSource = (b: Bubble): DeskSource => ({
  id: b.id,
  ...(b.quote ? { quote: b.quote } : {}),
  // A mark without a note carries only its quote.
  text: b.body === b.quote ? "" : b.body,
});

const waitingLabel = (n: number) =>
  `${n} ${n === 1 ? "poznámka čeká" : n < 5 ? "poznámky čekají" : "poznámek čeká"} na věty. Tvoje věty zůstanou, jak jsou.`;

function lengthLabel(text: string): string {
  const words = text.split(/\s+/).filter(Boolean).length;
  if (!words) return "";
  // ~130 words per minute for Czech speech
  return `${words} ${words === 1 ? "slovo" : words < 5 ? "slova" : "slov"}, ${words < 130 ? "necelá minuta" : `asi ${Math.round(words / 130)} min`} čtení. Cíl je 12–15 minut.`;
}

/** The text of a reading as it lies on the desk, including the preacher's own corrections. */
function readingText(key: Parameters<typeof readingSlotKey>[0]): string {
  try {
    const slot = JSON.parse(localStorage.getItem(readingSlotKey(key)) ?? "null") as ReadingSlot | null;
    return slot?.text ?? "";
  } catch {
    return "";
  }
}

export default function Notebook(props: NotebookProps) {
  return props.open ? <Desk {...props} /> : null;
}

/**
 * Where the sermon comes together. Notes from the passes wait on the right;
 * laid on the desk they stand among the preacher's own sentences, and the
 * companion writes them out so that they follow from what is around them. It
 * never touches a sentence that is already there.
 */
function Desk({ onClose, artifacts, onSermonChange, bubbles, usedIds, onRestore }: NotebookProps) {
  const sunday = useSunday();
  const { blocks, update, latest } = useDesk(artifacts.sermonText, onSermonChange);
  const [run, setRun] = useState<{ places: string[][]; texts: string[] } | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const [pass, setPass] = useState(ALL);
  const [query, setQuery] = useState("");
  const [side, setSide] = useState<"text" | "notes">("text");
  const [over, setOver] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; undo?: DeskBlock[] } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);

  const busy = run !== null;
  const shown = run ? applyPlaces(blocks, run.places, run.texts) : blocks;
  const waiting = blocks.filter((b) => b.state === "note").length;
  const sermon = deskText(blocks);

  // A dialog: takes focus, holds the page still, gives focus back.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    rootRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      before?.focus();
      abort.current?.abort();
    };
  }, []);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const items = [...(rootRef.current?.querySelectorAll<HTMLElement>("button, textarea, input, a[href], [tabindex='0']") ?? [])].filter(
      (el) => el.offsetParent && !(el as HTMLButtonElement).disabled
    );
    const edge = e.shiftKey ? items[0] : items[items.length - 1];
    if (document.activeElement === edge || document.activeElement === rootRef.current && e.shiftKey) {
      e.preventDefault();
      (e.shiftKey ? items[items.length - 1] : items[0])?.focus();
    }
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.undo ? 6000 : 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const change = useCallback(
    (fn: (blocks: DeskBlock[]) => DeskBlock[]) => {
      setToast(null);
      update(fn);
    },
    [update]
  );

  const show = (id: string, focus = false) => {
    setCurrent(id);
    requestAnimationFrame(() => {
      const el = rootRef.current?.querySelector<HTMLElement>(`[data-block="${id}"]`);
      if (focus) el?.querySelector("textarea")?.focus();
      else el?.scrollIntoView({ block: "nearest" });
    });
  };

  /** Put a block after another one; an empty paragraph gives up its place. */
  const insertAfter = (list: DeskBlock[], block: DeskBlock, after: string | null): DeskBlock[] => {
    const found = list.findIndex((b) => b.id === after);
    const at = found < 0 ? list.length - 1 : found;
    const target = list[at];
    const empty = target && target.state === "own" && !target.text.trim();
    return [...list.slice(0, empty ? at : at + 1), block, ...list.slice(at + 1)];
  };

  const place = (bubble: Bubble, after: string | null = current) => {
    if (busy || usedIds.has(bubble.id)) return;
    const block = noteBlock(toSource(bubble));
    change((list) => insertAfter(list, block, after));
    show(block.id);
    // On a phone the desk is on the other side of the switch.
    if (side === "notes") setToast({ text: "Přidáno do textu" });
  };

  const write = (id: string, text: string) => {
    if (!text.endsWith("\n\n") || !text.trim()) {
      change((list) => list.map((b) => (b.id === id ? { ...b, text } : b)));
      return;
    }
    // An empty line starts the next paragraph.
    const next = ownBlock();
    change((list) =>
      list.flatMap((b) => (b.id === id ? [{ ...b, text: text.trim() }, next] : [b]))
    );
    show(next.id, true);
  };

  const remove = (block: DeskBlock) => {
    const before = latest.current;
    change((list) => list.filter((b) => b.id !== block.id));
    if (block.state !== "note" && block.text.trim()) setToast({ text: "Odstavec je pryč.", undo: before });
  };

  const moveUp = (id: string) =>
    change((list) => {
      const i = list.findIndex((b) => b.id === id);
      if (i < 1) return list;
      return [...list.slice(0, i - 1), list[i], list[i - 1], ...list.slice(i + 1)];
    });

  const writeBelow = (id: string) => {
    const next = ownBlock();
    change((list) => list.flatMap((b) => (b.id === id ? [b, next] : [b])));
    show(next.id, true);
  };

  const backToNotes = (block: DeskBlock) => {
    const before = latest.current;
    change((list) => list.flatMap((b) => (b.id === block.id ? block.sources.map(noteBlock) : [b])));
    setToast({ text: "Zpátky jsou tvoje poznámky.", undo: before });
  };

  const compose = async (only?: string) => {
    if (busy) return;
    const { parts, places } = composeRequest(latest.current, only);
    if (!places.length) return;
    setToast(null);
    setSide("text");
    setRun({ places, texts: [] });
    const controller = new AbortController();
    abort.current = controller;
    try {
      const res = await fetch("/api/ai/compose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          sunday: sunday.entry?.sundayName ?? "",
          readings: sunday.readings
            .filter((r) => r.lectionary)
            .map((r) => ({ label: r.label, reference: r.lectionary!.reference, text: readingText(r.key) })),
          parts,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "AI teď neodpovídá.");
      }
      let raw = "";
      await readStream(res, (chunk) => {
        raw += chunk;
        setRun({ places, texts: splitPlaces(raw) });
      });
      const texts = splitPlaces(raw);
      if (!texts.some(Boolean)) throw new Error("AI nic nenapsala. Zkus to znovu.");
      update((list) => applyPlaces(list, places, texts));
    } catch (e) {
      if (controller.signal.aborted) return;
      // Nothing was stored yet, so the notes are simply still there.
      setToast({ text: e instanceof TypeError ? "AI teď neodpovídá." : e instanceof Error ? e.message : "Nepovedlo se to." });
    }
    setRun(null);
  };

  /** Select a passage the feedback talks about. */
  const locate = (quote: string) => {
    setSide("text");
    const areas = [...(rootRef.current?.querySelectorAll<HTMLTextAreaElement>("[data-block] textarea") ?? [])];
    // The model quotes „exactly as written", but a stray comma is enough to miss.
    for (const needle of [quote, quote.split(/\s+/).slice(0, 4).join(" ")].map((n) => n.toLowerCase())) {
      for (const area of areas) {
        const at = area.value.toLowerCase().indexOf(needle);
        if (at < 0) continue;
        area.focus();
        area.setSelectionRange(at, at + needle.length);
        area.scrollIntoView({ block: "center" });
        return;
      }
    }
  };

  const insertProposal = (paragraph: string, after?: string) => {
    const block: DeskBlock = { id: newId(), state: "draft", text: paragraph, sources: [] };
    const needle = after?.toLowerCase();
    const target = needle && latest.current.find((b) => b.text.toLowerCase().includes(needle));
    change((list) => insertAfter(list, block, target ? target.id : null));
    show(block.id);
  };

  const categoryOf = useMemo(() => new Map(bubbles.map((b) => [b.id, b.category])), [bubbles]);
  const passes = [ALL, ...new Set(bubbles.map((b) => b.pass))];
  const activePass = passes.includes(pass) ? pass : ALL;
  const needle = query.trim().toLowerCase();
  const listed = bubbles.filter(
    (b) =>
      (activePass === ALL || b.pass === activePass) &&
      (!needle || [b.quote, b.body, b.label, b.where].some((x) => x?.toLowerCase().includes(needle)))
  );
  const free = listed.filter((b) => !usedIds.has(b.id));
  const used = listed.filter((b) => usedIds.has(b.id));
  const onDesk = new Set(blocks.flatMap((b) => b.sources.map((n) => n.id)));

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const to = over ?? blocks[blocks.length - 1].id;
    setOver(null);
    if (busy) return;
    const bubble = bubbles.find((b) => b.id === e.dataTransfer.getData(BUBBLE_TYPE));
    if (bubble) return place(bubble, to);
    const moved = blocks.find((b) => b.id === e.dataTransfer.getData(BLOCK_TYPE));
    if (moved && moved.id !== to) change((list) => insertAfter(list.filter((b) => b.id !== moved.id), moved, to));
  };

  const writingIds = new Set(run?.places.flat());

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Zápisník"
      tabIndex={-1}
      className={`${s.work} ${side === "text" ? s.showText : s.showNotes} ${busy ? s.busy : ""}`}
      style={{ outline: 0 }}
      onKeyDown={onKeyDown}
    >
      <header className={s.head}>
        <h2>Zápisník</h2>
        <p>{lengthLabel(sermon)}</p>
        <div className={s.switch}>
          <button type="button" aria-pressed={side === "text"} onClick={() => setSide("text")}>
            Text
          </button>
          <button type="button" aria-pressed={side === "notes"} onClick={() => setSide("notes")}>
            Poznámky
          </button>
        </div>
        <button type="button" className={s.shut} onClick={onClose}>
          Zavřít
        </button>
      </header>

      <section
        className={s.sheet}
        aria-label="Text kázání"
        onDragOver={(e) => {
          const types = e.dataTransfer.types;
          if (!types.includes(BUBBLE_TYPE) && !types.includes(BLOCK_TYPE)) return;
          e.preventDefault();
          const id = (e.target as Element).closest<HTMLElement>("[data-block]")?.dataset.block;
          setOver(id ?? blocks[blocks.length - 1].id);
        }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOver(null)}
        onDrop={onDrop}
      >
        <div className={s.paper}>
          {shown.map((b, i) =>
            b.state === "note" ? (
              <div
                key={b.id}
                data-block={b.id}
                data-cat={categoryOf.get(b.sources[0].id) ?? "notebook"}
                tabIndex={0}
                draggable={!busy}
                className={`${s.block} ${s.waiting} ${current === b.id ? s.current : ""} ${over === b.id ? s.over : ""} ${writingIds.has(b.id) ? s.writing : ""}`}
                onFocus={() => setCurrent(b.id)}
                onDragStart={(e) => e.dataTransfer.setData(BLOCK_TYPE, b.id)}
                onDragEnd={() => setOver(null)}
              >
                <p>
                  {b.sources[0].quote && <b>{b.sources[0].quote} </b>}
                  {b.sources[0].text}
                </p>
                <div className={s.ops}>
                  <button type="button" onClick={() => compose(b.id)}>Dopsat jen tohle</button>
                  <button type="button" onClick={() => writeBelow(b.id)}>Psát pod to</button>
                  {i > 0 && <button type="button" onClick={() => moveUp(b.id)}>Posunout výš</button>}
                  <button type="button" onClick={() => remove(b)}>Vrátit mezi poznámky</button>
                </div>
              </div>
            ) : (
              <div
                key={b.id}
                data-block={b.id}
                className={`${s.block} ${b.state === "draft" ? s.draft : ""} ${over === b.id ? s.over : ""}`}
              >
                {b.state === "draft" && (
                  <p className={s.from}>
                    {b.sources.length ? "Dopsáno z tvých poznámek." : "Návrh ze zpětné vazby."} Uprav si to, ať to zní
                    jako ty.
                  </p>
                )}
                <GrowTextarea
                  aria-label={`Odstavec ${i + 1}`}
                  value={b.text}
                  readOnly={busy}
                  placeholder={
                    shown.length === 1
                      ? "Piš, nebo sem přesuň poznámky a poskládej si je, jak mají jít za sebou."
                      : "Piš dál."
                  }
                  onFocus={() => setCurrent(b.id)}
                  onChange={(e) => write(b.id, e.target.value)}
                />
                {(b.text || b.sources.length > 0 || i < shown.length - 1) && (
                  <div className={s.ops}>
                    {b.state === "draft" && (
                      <button
                        type="button"
                        className={s.strong}
                        onClick={() => change((list) => list.map((x) => (x.id === b.id ? { ...x, state: "own" } : x)))}
                      >
                        Nechat
                      </button>
                    )}
                    {b.state === "draft" && b.sources.length > 0 && (
                      <button type="button" onClick={() => compose(b.id)}>Zkusit jinak</button>
                    )}
                    {b.sources.length > 0 && (
                      <button type="button" onClick={() => backToNotes(b)}>Zpět na poznámky</button>
                    )}
                    {b.text && <button type="button" onClick={() => writeBelow(b.id)}>Psát pod to</button>}
                    {b.text && i > 0 && <button type="button" onClick={() => moveUp(b.id)}>Posunout výš</button>}
                    <button type="button" onClick={() => remove(b)}>Odebrat</button>
                  </div>
                )}
              </div>
            )
          )}

          <FeedbackCard artifacts={artifacts} onLocate={locate} onInsert={insertProposal} />
          <ReviseCard artifacts={artifacts} onReplace={onSermonChange} />
        </div>

        {(waiting > 0 || busy) && (
          <div className={s.fill} role="status">
            <button type="button" className={guide.btn} disabled={busy} onClick={() => compose()}>
              {busy ? "Dopisuji…" : "Dopsat do vět"}
            </button>
            <span>{busy ? "Čtu celou plochu a navazuji na okolní věty." : waitingLabel(waiting)}</span>
          </div>
        )}
      </section>

      <aside className={s.pool} aria-label="Poznámky z přípravy">
        {bubbles.length === 0 ? (
          <p className={s.empty}>Zatím tu nic není. Označ slovo v textu nebo odpověz na otázku v průvodci.</p>
        ) : (
          <>
            {bubbles.length > 8 && (
              <input
                type="search"
                className={s.search}
                aria-label="Hledat v poznámkách"
                placeholder="Hledat v poznámkách"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            )}
            {passes.length > 2 && (
              <div className={s.passes}>
                {passes.map((p) => (
                  <button key={p} type="button" aria-pressed={activePass === p} onClick={() => setPass(p)}>
                    {p}
                  </button>
                ))}
              </div>
            )}
            {free.map((b) => (
              <button
                key={b.id}
                type="button"
                className={s.pick}
                data-cat={b.category}
                title="Přesunout do textu"
                draggable={!busy}
                disabled={busy}
                onClick={() => place(b)}
                onDragStart={(e) => e.dataTransfer.setData(BUBBLE_TYPE, b.id)}
                onDragEnd={() => setOver(null)}
              >
                <NoteBody bubble={b} />
              </button>
            ))}
            {listed.length === 0 && <p className={s.empty}>Tomuhle nic neodpovídá.</p>}
            {used.length > 0 && <h3>Už v textu</h3>}
            {used.map((b) => (
              <div key={b.id} className={`${s.pick} ${s.used}`} data-cat={b.category}>
                <NoteBody bubble={b} />
                {!onDesk.has(b.id) && (
                  <button type="button" onClick={() => onRestore(b.id)}>
                    Vrátit mezi poznámky
                  </button>
                )}
              </div>
            ))}
            <MirrorCard bubbles={bubbles} />
          </>
        )}
      </aside>

      {toast && (
        <div className={s.toast} role="status">
          {toast.text}
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                const before = toast.undo!;
                change(() => before);
              }}
            >
              Vrátit zpět
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function NoteBody({ bubble: b }: { bubble: Bubble }) {
  return (
    <>
      <span className={s.tag}>
        <b>{b.label}</b>
        <span>{b.where ?? b.pass}</span>
      </span>
      {b.quote && <strong>{b.quote}</strong>}
      {b.body !== b.quote && <em>{b.body}</em>}
    </>
  );
}
