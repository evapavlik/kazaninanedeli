"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { Bubble } from "@/hooks/useBubbles";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { allEdits, newId, withEdits, type DeskBlock, type Proposal } from "@/lib/desk";
import {
  CHAT_KEY,
  countWords,
  minutesOf,
  plural,
  startOf,
  type ChatAnswer,
  type ChatMessage,
  type ChatPlace,
  type ChatRequest,
} from "@/lib/sermon-chat";
import GrowTextarea from "./GrowTextarea";
import guide from "./guide.module.css";
import s from "./notebook.module.css";

export interface Pin {
  id: string;
  range: Range;
  passages: { block: string; quote: string }[];
}

interface SermonChatProps {
  hidden: boolean;
  /** The desk right now; read when a message leaves and when its answer lands. */
  latest: RefObject<DeskBlock[]>;
  blocks: DeskBlock[];
  /** Notes that are not in the sermon yet. */
  notes: Bubble[];
  preparation: string[];
  sunday: () => Pick<ChatRequest, "sunday" | "readings">;
  pins: Pin[];
  onUnpin: (id?: string) => void;
  onPropose: (proposals: Omit<Proposal, "sources">[], noteIds: string[][]) => { ids: string[]; missed: number };
  onDecide: (ids: string[], keep: boolean) => void;
  onShowEdit: (id: string) => void;
  onShowBlock: (id: string) => void;
}

const WHOLE = ["Kde je to moc stručné?", "Které poznámky zbývají?", "Projdi celé kázání"];
const PASSAGE = ["Rozveď to", "Přidej příklad ze života", "Řekni to jednodušeji"];
const EMPTY: ChatMessage[] = [];
const KEPT_MESSAGES = 80;

const isText = (b: DeskBlock) => b.state === "own" && !!withEdits(b).trim();

/** A message as the companion remembers it. */
const remembered = (m: ChatMessage) =>
  [
    m.quotes?.length ? `(k pasáži ${m.quotes.map((q) => `„${q.slice(0, 300)}“`).join(", ")})` : "",
    m.text,
    ...(m.places ?? []).map((p) => `- místo „${p.start}“: ${p.why}${p.question ? ` (${p.question})` : ""}`),
    m.edits?.length ? "(návrhy vyznačené v textu)" : "",
  ]
    .filter(Boolean)
    .join("\n");

/** Talking about the sermon while looking at it. Nothing it offers changes the text by itself. */
export default function SermonChat(props: SermonChatProps) {
  const { hidden, latest, blocks, notes, pins, onUnpin } = props;
  const [stored, setMessages] = useLocalStorage<ChatMessage[]>(CHAT_KEY, EMPTY);
  const messages = Array.isArray(stored) ? stored : EMPTY;
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<{ error: string; retry: () => void } | null>(null);
  const abort = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => () => abort.current?.abort(), []);

  // A new answer is read from its beginning, so show the question it follows.
  const count = messages.length;
  useEffect(() => {
    const log = logRef.current;
    if (!log || hidden) return;
    const mine = [...log.querySelectorAll<HTMLElement>("[data-me]")].pop();
    const bottom = log.scrollHeight - log.clientHeight;
    log.scrollTop = !busy && mine ? Math.min(bottom, mine.offsetTop - log.offsetTop - 14) : bottom;
  }, [count, busy, hidden]);
  useEffect(() => {
    if (pins.length) inputRef.current?.focus({ preventScroll: true });
  }, [pins.length]);

  const add = (...added: ChatMessage[]) => setMessages((list) => [...(Array.isArray(list) ? list : []), ...added].slice(-KEPT_MESSAGES));

  const ask = async (message: string, passages: Pin["passages"], history: ChatMessage[], after: ChatMessage[] = []) => {
    const paragraphs = latest.current.filter(isText);
    const number = (id: string) => paragraphs.findIndex((b) => b.id === id) + 1;
    const known = new Set(notes.map((n) => n.id));
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true);
    setFailed(null);
    try {
      const request: ChatRequest = {
        ...props.sunday(),
        paragraphs: paragraphs.map((b) => ({ text: b.text, ...(b.edits?.length ? { offered: withEdits(b) } : {}) })),
        passages: passages.map((p) => ({ paragraph: number(p.block), quote: p.quote })).filter((p) => p.paragraph > 0),
        notes: notes.map((n) => ({
          id: n.id,
          text: [n.label, n.where, n.quote && `„${n.quote}“`, n.body !== n.quote && n.body].filter(Boolean).join(" · "),
        })),
        preparation: props.preparation,
        history: history.slice(-12).map((m) => ({ who: m.who, text: remembered(m) })),
        message,
        minutes: minutesOf(countWords(paragraphs.map((b) => b.text).join(" "))),
      };
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify(request),
      });
      const answer = (await res.json().catch(() => ({}))) as ChatAnswer & { error?: string };
      if (!res.ok) throw new Error(answer.error || "AI teď neodpovídá.");

      const real = (ids: string[]) => ids.filter((id) => known.has(id));
      const { ids, missed } = answer.edits.length
        ? props.onPropose(
            answer.edits.map((e) => ({ block: paragraphs[e.paragraph - 1].id, mode: e.mode, anchor: e.anchor, text: e.text })),
            answer.edits.map((e) => real(e.noteIds))
          )
        : { ids: [], missed: 0 };
      const places = answer.places.map((p): ChatPlace => {
        const block = paragraphs[p.paragraph - 1];
        return { block: block.id, start: startOf(withEdits(block)), why: p.why, noteIds: real(p.noteIds), question: p.question, on: true };
      });
      add(
        {
          id: newId(),
          who: "ai",
          text: answer.reply,
          ...(places.length ? { places } : {}),
          ...(ids.length ? { edits: ids } : {}),
          ...(missed ? { missed } : {}),
        },
        ...after
      );
      if (ids[0]) props.onShowEdit(ids[0]);
    } catch (e) {
      if (controller.signal.aborted) return;
      const error = e instanceof TypeError ? "AI teď neodpovídá." : e instanceof Error ? e.message : "Nepovedlo se to.";
      setFailed({ error, retry: () => ask(message, passages, history, after) });
    }
    setBusy(false);
  };

  const send = (text: string) => {
    const message = text.trim();
    if (!message || busy) return;
    const passages = pins.flatMap((p) => p.passages);
    const quotes = pins.map((p) => p.passages.map((x) => x.quote).join(" "));
    add({ id: newId(), who: "me", text: message, ...(quotes.length ? { quotes } : {}) });
    setDraft("");
    onUnpin();
    ask(message, passages, messages);
  };

  const writePlaces = (m: ChatMessage) => {
    const chosen = m.places!.filter((p) => p.on);
    if (!chosen.length || busy) return;
    const write = chosen.filter((p) => !p.question);
    const open = chosen.filter((p) => p.question);
    const questions: ChatMessage[] = open.length
      ? [{ id: newId(), who: "ai", text: open.map((p) => `K místu „${p.start}“: ${p.question}`).join("\n\n") }]
      : [];
    setMessages((list) => list.map((x) => (x.id === m.id ? { ...x, done: true } : x)));
    if (!write.length) return add(...questions);

    const paragraphs = latest.current.filter(isText);
    const text = `Rozveď ${write.map((p) => `„${p.start}“`).join(", ")}`;
    add({ id: newId(), who: "me", text });
    ask(
      `Rozveď v textu tahle místa, každé zvlášť:\n${write
        .map((p) => {
          const n = paragraphs.findIndex((b) => b.id === p.block) + 1;
          return `- ${n ? `odstavec ${n}` : `místo „${p.start}“`}: ${p.why}${p.noteIds.length ? ` (poznámky ${p.noteIds.join(", ")})` : ""}`;
        })
        .join("\n")}`,
      [],
      messages,
      questions
    );
  };

  const togglePlace = (id: string, at: number) =>
    setMessages((list) =>
      list.map((m) => (m.id === id ? { ...m, places: m.places!.map((p, i) => (i === at ? { ...p, on: !p.on } : p)) } : m))
    );

  const pending = new Set(allEdits(blocks).map((e) => e.id));
  const hasText = blocks.some(isText);
  const chips = pins.length ? PASSAGE : WHOLE;

  return (
    <div className={s.chat} hidden={hidden}>
      <div className={s.log} ref={logRef} role="log" aria-label="Rozhovor o kázání">
        {!messages.length && <p>Řekni, co s textem. Můžeme projít celé kázání, nebo jen pasáž, kterou v něm označíš.</p>}
        {messages.map((m) =>
          m.who === "me" ? (
            <div key={m.id} className={s.me} data-me="">
              {m.quotes?.map((q, i) => <q key={i}>{q.length > 90 ? `${q.slice(0, 88)}…` : q}</q>)}
              {m.text}
            </div>
          ) : (
            <Answer key={m.id} message={m} pending={pending} onDecide={props.onDecide} onShowEdit={props.onShowEdit}>
              {m.places && (
                <>
                  <ul className={s.places}>
                    {m.places.map((p, i) => (
                      <li key={i}>
                        <input
                          type="checkbox"
                          aria-label={`Rozvést: ${p.start}`}
                          checked={p.on}
                          disabled={m.done || busy}
                          onChange={() => togglePlace(m.id, i)}
                        />
                        <div>
                          <button type="button" onClick={() => props.onShowBlock(p.block)}>
                            {p.start}
                          </button>
                          {p.why}
                          {(p.question || p.noteIds.length > 0) && (
                            <small>{p.question ? "Potřebuju k tomu něco od tebe." : "Z tvé poznámky."}</small>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                  {!m.done && (
                    <button
                      type="button"
                      className={guide.btn}
                      disabled={busy || !m.places.some((p) => p.on)}
                      onClick={() => writePlaces(m)}
                    >
                      {m.places.some((p) => p.on)
                        ? `Rozvést ${plural(m.places.filter((p) => p.on).length, "místo", "místa", "míst")}`
                        : "Vyber aspoň jedno místo"}
                    </button>
                  )}
                </>
              )}
            </Answer>
          )
        )}
        {busy && <p className={s.quiet}>Čtu kázání…</p>}
        {failed && (
          <div role="alert">
            <p>{failed.error}</p>
            <button type="button" className={s.link} onClick={failed.retry}>
              Zkusit znovu
            </button>
          </div>
        )}
        {messages.length > 0 && !busy && (
          <button type="button" className={`${s.link} ${s.clear}`} onClick={() => { setMessages(EMPTY); setFailed(null); }}>
            Začít nový rozhovor
          </button>
        )}
      </div>

      <form
        className={s.ask}
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        {pins.length > 0 ? (
          <div className={s.scope}>
            {pins.length === 1 ? "Mluvíme jen o téhle pasáži:" : "Mluvíme jen o těchto pasážích:"}
            <ul>
              {pins.map((p) => (
                <li key={p.id}>
                  <span>{p.passages.map((x) => x.quote).join(" ")}</span>
                  <button type="button" onClick={() => onUnpin(p.id)}>
                    Zrušit
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className={`${s.scope} ${s.scopeHint}`}>Mluvíme o celém kázání. Označ v textu pasáž, když chceš mluvit jen o ní.</p>
        )}
        <div className={s.chips}>
          {chips.map((c) => (
            <button key={c} type="button" disabled={busy || !hasText} onClick={() => send(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className={s.box}>
          <GrowTextarea
            ref={inputRef}
            aria-label="Zpráva do chatu"
            placeholder={pins.length ? "Co s tím mám udělat?" : "Napiš, co potřebuješ"}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              send(draft);
            }}
          />
          <button type="submit" className={guide.btn} disabled={busy || !draft.trim() || !hasText}>
            Poslat
          </button>
        </div>
      </form>
    </div>
  );
}

function Answer({
  message: m,
  pending,
  onDecide,
  onShowEdit,
  children,
}: {
  message: ChatMessage;
  pending: Set<string>;
  onDecide: (ids: string[], keep: boolean) => void;
  onShowEdit: (id: string) => void;
  children?: ReactNode;
}) {
  const open = (m.edits ?? []).filter((id) => pending.has(id));
  const many = open.length > 1;
  return (
    <div className={s.answer}>
      <p>{m.text}</p>
      {children}
      {open.length > 0 && (
        <div className={s.row}>
          <button type="button" className={guide.btn} onClick={() => onDecide(open, true)}>
            {many ? "Nechat všechny" : "Nechat"}
          </button>
          <button type="button" className={s.link} onClick={() => onDecide(open, false)}>
            {many ? "Zahodit všechny" : "Zahodit"}
          </button>
          <button type="button" className={s.link} onClick={() => onShowEdit(open[0])}>
            Ukázat v textu
          </button>
        </div>
      )}
      {!!m.missed && (
        <p className={s.quiet}>
          {plural(m.missed, "návrh nenašel", "návrhy nenašly", "návrhů nenašlo")} v textu své místo. Zkus si o ně říct znovu.
        </p>
      )}
    </div>
  );
}
