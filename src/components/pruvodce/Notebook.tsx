"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Bubble } from "@/hooks/useBubbles";
import { useDesk } from "@/hooks/useDesk";
import type { SermonArtifacts } from "@/hooks/useSermonArtifacts";
import { useSunday } from "@/hooks/useSunday";
import {
  addProposals,
  allEdits,
  applyPlaces,
  composeRequest,
  deskText,
  dropEdits,
  keepEdits,
  noteBlock,
  ownBlock,
  sourcesOf,
  splitPlaces,
  withEdits,
  type DeskBlock,
  type DeskSource,
  type Proposal,
} from "@/lib/desk";
import { blockElement, passageRanges, passagesIn, rangeIn, wholeWords } from "@/lib/desk-dom";
import { addPin, placePins, type Pin } from "@/lib/passages";
import { GOAL, countWords, minutesOf, plural } from "@/lib/sermon-chat";
import { readingSlotKey, type ReadingSlot } from "@/lib/sunday-storage";
import FeedbackCard, { preparationLines } from "./FeedbackCard";
import MirrorCard from "./MirrorCard";
import SermonChat from "./SermonChat";
import SermonEditor, { type SurfaceAction } from "./SermonEditor";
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
  /** Notes whose paragraph is gone stay marked as used. */
  onConsume: (ids: string[]) => void;
}

const ALL = "Vše";
const BUBBLE_TYPE = "text/x-kazani-note";
const BLOCK_TYPE = "text/x-kazani-block";
const PINS = "sermon-pins";

const toSource = (b: Bubble): DeskSource => ({
  id: b.id,
  ...(b.quote ? { quote: b.quote } : {}),
  // A mark without a note carries only its quote.
  text: b.body === b.quote ? "" : b.body,
});

const waitingLabel = (n: number) =>
  `${n} ${n === 1 ? "poznámka čeká" : n < 5 ? "poznámky čekají" : "poznámek čeká"} na věty. Tvoje věty zůstanou, jak jsou.`;

const minutes = (words: number) => (words < 130 ? "necelá minuta" : `asi ${minutesOf(words)} min`);

/** Typing within this long is one step back. */
const STEP_MS = 900;
const HISTORY = 200;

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

/** The caret goes where the text changed when a step is taken back. */
function firstChange(before: DeskBlock[], after: DeskBlock[]): { id: string; at: number } | null {
  const old = new Map(before.map((b) => [b.id, b.text]));
  const b = after.find((x) => x.state === "own" && old.get(x.id) !== x.text);
  if (!b) return null;
  const was = old.get(b.id) ?? "";
  let end = 0;
  while (end < b.text.length && end < was.length && b.text.at(-1 - end) === was.at(-1 - end)) end++;
  return { id: b.id, at: b.text.length - end };
}

/**
 * Where the sermon comes together: one continuous text, and beside it either
 * the notes from the passes or a conversation about the text. Whatever the
 * companion writes stands marked in the text until the preacher keeps it.
 */
function Desk({ onClose, artifacts, onSermonChange, bubbles, usedIds, onRestore, onConsume }: NotebookProps) {
  const sunday = useSunday();
  const { blocks, update, latest } = useDesk(artifacts.sermonText, onSermonChange);
  const [run, setRun] = useState<{ places: string[][]; texts: string[] } | null>(null);
  const [history, setHistory] = useState<{ past: DeskBlock[][]; future: DeskBlock[][] }>({ past: [], future: [] });
  const [pass, setPass] = useState(ALL);
  const [query, setQuery] = useState("");
  const [side, setSide] = useState<"chat" | "notes">(() => (countWords(artifacts.sermonText) > 80 ? "chat" : "notes"));
  const [folded, setFolded] = useState(false);
  const [taken, setTaken] = useState<Pin[]>([]);
  const [grab, setGrab] = useState<{ top: number; left: number } | null>(null);
  const [line, setLine] = useState<{ top: number; before: string | null } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const current = useRef<string | null>(null);
  const typedAt = useRef(0);
  const abort = useRef<AbortController | null>(null);

  const busy = run !== null;
  const shown = useMemo(() => (run ? applyPlaces(blocks, run.places, run.texts) : blocks), [blocks, run]);
  const pins = useMemo(() => placePins(taken, blocks), [taken, blocks]);
  const waiting = blocks.filter((b) => b.state === "note").length;
  const offers = allEdits(blocks);
  const words = countWords(deskText(blocks));
  const withOffers = countWords(blocks.filter((b) => b.state === "own").map(withEdits).join(" "));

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
    const items = [
      ...(rootRef.current?.querySelectorAll<HTMLElement>("button, textarea, input, a[href], [tabindex='0']") ?? []),
    ].filter((el) => el.offsetParent && !(el as HTMLButtonElement).disabled);
    const edge = e.shiftKey ? items[0] : items[items.length - 1];
    if (document.activeElement === edge || (document.activeElement === rootRef.current && e.shiftKey)) {
      e.preventDefault();
      (e.shiftKey ? items[items.length - 1] : items[0])?.focus();
    }
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  /* ---- changes and steps back ---- */

  const remember = useCallback(() => {
    const now = latest.current;
    setHistory((h) => ({ past: [...h.past, now].slice(-HISTORY), future: [] }));
  }, [latest]);

  const change = useCallback(
    (fn: (blocks: DeskBlock[]) => DeskBlock[]) => {
      remember();
      typedAt.current = 0;
      update(fn);
    },
    [remember, update]
  );

  const onBeforeType = () => {
    if (Date.now() - typedAt.current > STEP_MS) remember();
    typedAt.current = Date.now();
  };

  const onRead = (read: (before: DeskBlock[]) => { blocks: DeskBlock[]; lost: string[] }) => {
    const { blocks: next, lost } = read(latest.current);
    update(() => next);
    if (lost.length) onConsume(lost);
  };

  const step = (direction: "undo" | "redo") => {
    const { past, future } = history;
    const to = direction === "undo" ? past[past.length - 1] : future[0];
    if (!to || busy) return;
    const now = latest.current;
    setHistory(
      direction === "undo"
        ? { past: past.slice(0, -1), future: [now, ...future] }
        : { past: [...past, now], future: future.slice(1) }
    );
    typedAt.current = 0;
    update(() => to);
    const place = firstChange(now, to);
    if (!place) return;
    requestAnimationFrame(() => {
      const root = surfaceRef.current;
      const p = root && blockElement(root, place.id);
      if (!p) return;
      p.scrollIntoView({ block: "nearest" });
      if (!root.contains(document.activeElement)) return;
      const selection = getSelection();
      selection?.removeAllRanges();
      selection?.addRange(rangeIn(p, place.at, place.at));
    });
  };

  /** Bring a place into view and let it light up for a moment. */
  const reveal = (find: (root: HTMLElement) => HTMLElement | null | undefined) =>
    requestAnimationFrame(() => {
      const target = surfaceRef.current && find(surfaceRef.current);
      if (!target) return;
      target.scrollIntoView({ block: "center" });
      target.classList.remove(s.flash);
      void target.offsetWidth;
      target.classList.add(s.flash);
      setTimeout(() => target.classList.remove(s.flash), 1900);
    });
  const showBlock = (id: string) => reveal((root) => blockElement(root, id));
  const showEdit = (id: string) => reveal((root) => root.querySelector<HTMLElement>(`[data-edit="${CSS.escape(id)}"]`));

  /* ---- notes in the text ---- */

  /** Put a block after another one; an empty paragraph gives up its place. */
  const insertAfter = (list: DeskBlock[], block: DeskBlock, after: string | null): DeskBlock[] => {
    const found = list.findIndex((b) => b.id === after);
    const at = found < 0 ? list.length - 1 : found;
    const target = list[at];
    const empty = target && target.state === "own" && !withEdits(target).trim();
    return [...list.slice(0, empty ? at : at + 1), block, ...list.slice(at + 1)];
  };
  const insertBefore = (list: DeskBlock[], block: DeskBlock, before: string | null): DeskBlock[] => {
    const at = list.findIndex((b) => b.id === before);
    return at < 0 ? insertAfter(list, block, null) : [...list.slice(0, at), block, ...list.slice(at)];
  };

  const place = (bubble: Bubble, before?: string | null) => {
    if (busy || usedIds.has(bubble.id)) return;
    const block = noteBlock(toSource(bubble));
    change((list) => (before === undefined ? insertAfter(list, block, current.current) : insertBefore(list, block, before)));
    current.current = block.id;
    showBlock(block.id);
  };

  const onAction = (action: SurfaceAction, id: string, edit?: string) => {
    if (action === "one" || action === "again") compose(id);
    else if (action === "keep" && edit) change((list) => keepEdits(list, [edit]));
    else if (action === "drop" && edit) change((list) => dropEdits(list, [edit]));
    else if (action === "back") change((list) => list.filter((b) => b.id !== id));
    else if (action === "up")
      change((list) => {
        const i = list.findIndex((b) => b.id === id);
        return i < 1 ? list : [...list.slice(0, i - 1), list[i], list[i - 1], ...list.slice(i + 1)];
      });
  };

  /** Offer a used note again; the words that grew out of it stay in the text. */
  const giveBack = (id: string) => {
    update((list) =>
      list.map((b) => (b.sources.some((n) => n.id === id) ? { ...b, sources: b.sources.filter((n) => n.id !== id) } : b))
    );
    onRestore(id);
  };

  const readingsWithText = () => ({
    sunday: sunday.entry?.sundayName ?? "",
    readings: sunday.readings
      .filter((r) => r.lectionary)
      .map((r) => ({ label: r.label, reference: r.lectionary!.reference, text: readingText(r.key) })),
  });

  const compose = async (only?: string) => {
    if (busy) return;
    const { parts, places } = composeRequest(latest.current, only);
    if (!places.length) return;
    setToast(null);
    setRun({ places, texts: [] });
    const controller = new AbortController();
    abort.current = controller;
    try {
      const res = await fetch("/api/ai/compose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ ...readingsWithText(), parts }),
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
      change((list) => applyPlaces(list, places, texts));
    } catch (e) {
      if (controller.signal.aborted) return;
      // Nothing was stored yet, so the notes are simply still there.
      setToast(e instanceof TypeError ? "AI teď neodpovídá." : e instanceof Error ? e.message : "Nepovedlo se to.");
    }
    setRun(null);
  };

  /* ---- what the chat and the feedback do with the text ---- */

  const propose = (proposals: Omit<Proposal, "sources">[], noteIds: string[][]) => {
    const source = new Map(bubbles.map((b) => [b.id, toSource(b)]));
    const full = proposals.map((p, i) => ({ ...p, sources: noteIds[i].map((id) => source.get(id)!).filter(Boolean) }));
    const result = addProposals(latest.current, full);
    if (result.ids.length) change(() => result.blocks);
    return { ids: result.ids, missed: result.missed };
  };
  const decide = (ids: string[], keep: boolean) => change((list) => (keep ? keepEdits : dropEdits)(list, ids));

  /** Select a passage the feedback talks about. */
  const locate = (quote: string) => {
    const root = surfaceRef.current;
    if (!root) return;
    // The model quotes „exactly as written", but a stray comma is enough to miss.
    for (const needle of [quote, quote.split(/\s+/).slice(0, 4).join(" ")].map((n) => n.toLowerCase())) {
      for (const b of latest.current) {
        const at = b.text.toLowerCase().indexOf(needle);
        const p = at < 0 ? null : blockElement(root, b.id);
        if (!p) continue;
        p.scrollIntoView({ block: "center" });
        const selection = getSelection();
        selection?.removeAllRanges();
        selection?.addRange(rangeIn(p, at, at + needle.length));
        return;
      }
    }
  };

  const insertProposal = (paragraph: string, after?: string) => {
    const added = paragraph.split(/\n{2,}/).filter((p) => p.trim()).map((p) => ownBlock(p.trim()));
    const needle = after?.toLowerCase();
    const target = needle && latest.current.find((b) => b.text.toLowerCase().includes(needle));
    change((list) => {
      let next = list;
      let previous = target ? target.id : null;
      for (const block of added) {
        next = insertAfter(next, block, previous);
        previous = block.id;
      }
      return next;
    });
    if (added[0]) showBlock(added[0].id);
  };

  /* ---- passages taken into the chat ---- */

  /** The selection, when it is in the text. */
  const selected = () => {
    const selection = getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return null;
    const range = selection.getRangeAt(0);
    return surfaceRef.current?.contains(range.commonAncestorContainer) && countWords(range.toString()) ? range : null;
  };
  useEffect(() => {
    const track = () => {
      const surface = surfaceRef.current;
      const selection = getSelection();
      const at = selection?.anchorNode;
      if (at && surface?.contains(at)) {
        const block = (at instanceof HTMLElement ? at : at.parentElement)?.closest<HTMLElement>("[data-block]");
        if (block) current.current = block.dataset.block!;
      }
      const range = selected();
      const box = sheetRef.current?.getBoundingClientRect();
      const rect =
        range && box
          ? [...range.getClientRects()].filter((r) => r.width && r.bottom > box.top && r.bottom < box.bottom).pop()
          : undefined;
      setGrab(
        rect
          ? {
              top: Math.min(rect.bottom + 8, window.innerHeight - 50),
              left: Math.max(12, Math.min(rect.right - 60, window.innerWidth - 170)),
            }
          : null
      );
    };
    const sheet = sheetRef.current;
    document.addEventListener("selectionchange", track);
    window.addEventListener("resize", track);
    sheet?.addEventListener("scroll", track);
    return () => {
      document.removeEventListener("selectionchange", track);
      window.removeEventListener("resize", track);
      sheet?.removeEventListener("scroll", track);
    };
  }, []);

  const takePassage = () => {
    const found = selected();
    if (!found || !surfaceRef.current) return;
    const range = wholeWords(found.cloneRange());
    const passages = passagesIn(surfaceRef.current, range, latest.current);
    if (!passages.length) return;
    setTaken(addPin(placePins(taken, latest.current), passages, latest.current));
    getSelection()?.removeAllRanges();
    setGrab(null);
    setSide("chat");
    setFolded(false);
    requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>("form textarea")?.focus({ preventScroll: true }));
  };

  // Drawn anew after every change of the text, because the change replaces what was marked.
  useEffect(() => {
    // Without the Highlight API the passages are still listed in the chat.
    if (!("highlights" in CSS)) return;
    const root = surfaceRef.current;
    const ranges = root ? pins.flatMap((pin) => pin.passages.flatMap((p) => passageRanges(root, p))) : [];
    if (ranges.length) CSS.highlights.set(PINS, new Highlight(...ranges));
    else CSS.highlights.delete(PINS);
    return () => void CSS.highlights.delete(PINS);
  }, [pins, shown]);

  /* ---- the pool of notes ---- */

  const categories = useMemo(() => new Map(bubbles.map((b) => [b.id, b.category])), [bubbles]);
  const categoryOf = useCallback((id: string) => categories.get(id) ?? "notebook", [categories]);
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
  const undecided = new Set(
    blocks.flatMap((b) => (b.state === "note" ? sourcesOf(b) : (b.edits ?? []).flatMap((e) => e.sources))).map((n) => n.id)
  );

  const onDragOver = (e: React.DragEvent) => {
    const types = e.dataTransfer.types;
    const surface = surfaceRef.current;
    if (!surface || (!types.includes(BUBBLE_TYPE) && !types.includes(BLOCK_TYPE))) return;
    e.preventDefault();
    const next = [...surface.children].find((c) => {
      const r = c.getBoundingClientRect();
      return e.clientY < r.top + r.height / 2;
    }) as HTMLElement | undefined;
    const top = surface.getBoundingClientRect().top;
    const y = next ? next.getBoundingClientRect().top - 13 : surface.lastElementChild!.getBoundingClientRect().bottom;
    setLine({ top: y - top, before: next?.dataset.block ?? null });
  };
  const onDrop = (e: React.DragEvent) => {
    if (!line) return;
    e.preventDefault();
    const { before } = line;
    setLine(null);
    if (busy) return;
    const bubble = bubbles.find((b) => b.id === e.dataTransfer.getData(BUBBLE_TYPE));
    if (bubble) return place(bubble, before);
    const moved = blocks.find((b) => b.id === e.dataTransfer.getData(BLOCK_TYPE));
    if (moved && moved.id !== before) change((list) => insertBefore(list.filter((b) => b.id !== moved.id), moved, before));
  };

  const openSide = (next: "chat" | "notes") => {
    setSide(next);
    setFolded(false);
  };

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Zápisník"
      tabIndex={-1}
      className={`${s.work} ${folded ? s.folded : ""} ${busy ? s.busy : ""}`}
      style={{ outline: 0 }}
      onKeyDown={onKeyDown}
    >
      {/* The CSS build does not know ::highlight() yet and refuses the whole stylesheet. */}
      <style>{`::highlight(${PINS}) { background-color: #cfe0e9; }`}</style>
      <header className={s.head}>
        <h2>Zápisník</h2>
        {words + withOffers > 0 && (
          <p>
            {plural(words, "slovo", "slova", "slov")}, {minutes(words)} čtení.{" "}
            {minutes(withOffers) !== minutes(words) && <b>S návrhy {minutes(withOffers)}. </b>}
            Cíl je {GOAL}.
          </p>
        )}
        <button type="button" className={`${s.link} ${s.undo}`} disabled={!history.past.length || busy} onClick={() => step("undo")}>
          Krok zpět
        </button>
        <button type="button" className={s.shut} onClick={onClose}>
          Zavřít
        </button>
      </header>

      <section
        ref={sheetRef}
        className={s.sheet}
        aria-label="Text kázání"
        onDragStart={(e) => {
          const id = (e.target as Element).closest?.<HTMLElement>("[data-note]")?.dataset.block;
          if (id) e.dataTransfer.setData(BLOCK_TYPE, id);
        }}
        onDragOver={onDragOver}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setLine(null)}
        onDragEnd={() => setLine(null)}
        onDrop={onDrop}
      >
        <div className={s.paper}>
          <SermonEditor
            rootRef={surfaceRef}
            blocks={shown}
            readOnly={busy}
            categoryOf={categoryOf}
            onBeforeType={onBeforeType}
            onRead={onRead}
            onHistory={step}
            onAction={onAction}
          />
          {line && <div className={s.line} style={{ top: line.top }} />}
          <FeedbackCard artifacts={artifacts} onLocate={locate} onInsert={insertProposal} />
        </div>

        {(waiting > 0 || offers.length > 0 || busy) && (
          <div className={s.fill} role="status">
            {waiting > 0 || busy ? (
              <>
                <button type="button" className={guide.btn} disabled={busy} onClick={() => compose()}>
                  {busy ? "Dopisuji…" : "Dopsat do vět"}
                </button>
                <span>{busy ? "Čtu celé kázání a navazuji na okolní věty." : waitingLabel(waiting)}</span>
              </>
            ) : (
              <>
                <button type="button" className={guide.btn} onClick={() => decide(offers.map((e) => e.id), true)}>
                  {offers.length > 1 ? "Nechat všechny" : "Nechat"}
                </button>
                <span>{plural(offers.length, "návrh čeká", "návrhy čekají", "návrhů čeká")} na tebe. Do kázání se počítá, až když ho necháš.</span>
              </>
            )}
          </div>
        )}
      </section>

      <aside className={s.side} aria-label="Chat a poznámky">
        <div className={s.tabs}>
          <button type="button" aria-pressed={side === "chat"} onClick={() => openSide("chat")}>
            Chat
          </button>
          <button type="button" aria-pressed={side === "notes"} onClick={() => openSide("notes")}>
            Poznámky
          </button>
          <button type="button" className={s.fold} aria-expanded={!folded} onClick={() => setFolded(!folded)}>
            {folded ? "Ukázat" : "Skrýt"}
          </button>
        </div>

        <SermonChat
          hidden={side !== "chat"}
          latest={latest}
          blocks={blocks}
          notes={bubbles.filter((b) => !usedIds.has(b.id))}
          preparation={preparationLines(artifacts)}
          sunday={readingsWithText}
          pins={pins}
          onUnpin={(id) => setTaken((list) => (id ? list.filter((p) => p.id !== id) : []))}
          onPinsUsed={() => setTaken(pins.map((p) => ({ ...p, used: true })))}
          onPropose={propose}
          onDecide={decide}
          onShowEdit={showEdit}
          onShowBlock={showBlock}
        />

        <div className={s.pool} hidden={side !== "notes"}>
          {bubbles.length === 0 ? (
            <p className={s.quiet}>Zatím tu nic není. Označ slovo v textu nebo odpověz na otázku v průvodci.</p>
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
                  onDragEnd={() => setLine(null)}
                >
                  <NoteBody bubble={b} />
                </button>
              ))}
              {listed.length === 0 && <p className={s.quiet}>Tomuhle nic neodpovídá.</p>}
              {used.length > 0 && <h3>Už v textu</h3>}
              {used.map((b) => (
                <div key={b.id} className={`${s.pick} ${s.used}`} data-cat={b.category}>
                  <NoteBody bubble={b} />
                  {!undecided.has(b.id) && (
                    <button type="button" onClick={() => giveBack(b.id)}>
                      Vrátit mezi poznámky
                    </button>
                  )}
                </div>
              ))}
              <MirrorCard bubbles={bubbles} />
            </>
          )}
        </div>
      </aside>

      {grab && !busy && (
        <button
          type="button"
          className={s.grab}
          style={grab}
          onMouseDown={(e) => e.preventDefault()}
          onClick={takePassage}
        >
          {pins.some((p) => !p.used) ? "Přidat do chatu" : "Vzít do chatu"}
        </button>
      )}
      {toast && (
        <div className={s.toast} role="status">
          {toast}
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
