"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { annotationCategories, type CategoryId } from "@/data/annotation-categories";
import type { PositionedAnnotation } from "@/hooks/useAnnotations";
import GrowTextarea from "./GrowTextarea";
import NotePicker, { pickerPosition } from "./NotePicker";
import s from "./guide.module.css";

interface AnnotatedTextDisplayProps {
  text: string;
  annotations: PositionedAnnotation[];
  /** Returns the new mark's id, or null when it would overlap another. */
  onAdd: (start: number, end: number, selected: string, category: CategoryId) => string | null;
  onRemove: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  /** „Co to znamená?" for the current selection. */
  onAsk: (selected: string) => void;
  /** The answer, shown right under the text it came from. */
  answer?: React.ReactNode;
}

interface Pending {
  start: number;
  end: number;
  at: { left: number; top: number };
}

/** Character offset of a DOM position within the text. */
function offsetIn(box: HTMLElement, node: Node, offset: number): number {
  const range = document.createRange();
  range.selectNodeContents(box);
  range.setEnd(node, offset);
  return range.toString().length;
}

/** The DOM range covering text[start, end). */
function rangeOf(box: HTMLElement, start: number, end: number): Range | null {
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let at = 0;
  let begun = false;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const length = node.textContent?.length ?? 0;
    if (!begun && start < at + length) {
      range.setStart(node, start - at);
      begun = true;
    }
    if (begun && end <= at + length) {
      range.setEnd(node, end - at);
      return range;
    }
    at += length;
  }
  return null;
}

/** Where in the text a click landed. */
function offsetFromPoint(box: HTMLElement, x: number, y: number): number | null {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  const position = doc.caretPositionFromPoint?.(x, y);
  const range = position ? null : doc.caretRangeFromPoint?.(x, y);
  const node = position?.offsetNode ?? range?.startContainer;
  if (!node || !box.contains(node)) return null;
  return offsetIn(box, node, position?.offset ?? range?.startOffset ?? 0);
}

/** Scripture with the preacher's marks in it and her notes beside it. */
export default function AnnotatedTextDisplay({
  text,
  annotations,
  onAdd,
  onRemove,
  onUpdateNote,
  onAsk,
  answer,
}: AnnotatedTextDisplayProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const notesRef = useRef<HTMLElement>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);

  const marks = useMemo(
    () => annotations.filter((a) => a.endIndex <= text.length).sort((a, b) => a.startIndex - b.startIndex),
    [annotations, text]
  );

  const open = useCallback(
    (from: number, to: number) => {
      const box = boxRef.current;
      if (!box) return;
      // Whole words, without the comma or full stop after them.
      let start = from;
      let end = to;
      while (start < end && /\s/.test(text[start])) start++;
      while (end > start && /\s/.test(text[end - 1])) end--;
      while (start > 0 && /\S/.test(text[start - 1])) start--;
      while (end < text.length && /\S/.test(text[end])) end++;
      const raw = text.slice(start, end);
      const lead = raw.match(/^[„‚"(]+/)?.[0].length ?? 0;
      const trail = raw.match(/[.,;:!?“”‘’")]+$/)?.[0].length ?? 0;
      if (lead + trail >= raw.length) return;
      start += lead;
      end -= trail;

      const hit = marks.find((a) => a.startIndex < end && a.endIndex > start);
      if (hit) {
        setPending(null);
        setActive(hit.id);
        window.getSelection()?.removeAllRanges();
        const note = notesRef.current?.querySelector(`[data-note="${hit.id}"]`);
        note?.scrollIntoView({ block: "nearest", behavior: "smooth" });
        return;
      }
      const range = rangeOf(box, start, end);
      if (!range) return;
      const selection = window.getSelection();
      if (selection && (selection.isCollapsed || selection.toString() !== range.toString())) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setPending({ start, end, at: pickerPosition(range, true) });
    },
    [marks, text]
  );

  // Dragging with a mouse and long-pressing on a phone both end in
  // `selectionchange`; wait until the selection settles.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onChange = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const selection = window.getSelection();
        const box = boxRef.current;
        if (!selection || selection.isCollapsed || !selection.rangeCount || !box) return;
        const range = selection.getRangeAt(0);
        if (!box.contains(range.startContainer) || !box.contains(range.endContainer)) return;
        open(
          offsetIn(box, range.startContainer, range.startOffset),
          offsetIn(box, range.endContainer, range.endOffset)
        );
      }, 250);
    };
    document.addEventListener("selectionchange", onChange);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", onChange);
    };
  }, [open]);

  const close = useCallback(() => setPending(null), []);

  const onTextClick = (e: React.MouseEvent) => {
    const box = boxRef.current;
    if (!box || !window.getSelection()?.isCollapsed) return;
    const at = offsetFromPoint(box, e.clientX, e.clientY);
    if (at === null) return;
    // A click between two words belongs to the one before it.
    const i = /\S/.test(text[at] ?? " ") ? at : at - 1;
    if (i >= 0 && /\S/.test(text[i])) open(i, i + 1);
  };

  const finish = () => {
    setPending(null);
    window.getSelection()?.removeAllRanges();
  };
  const choose = (category: CategoryId) => {
    if (!pending) return;
    const id = onAdd(pending.start, pending.end, text.slice(pending.start, pending.end), category);
    setActive(id);
    setFresh(id);
    finish();
  };

  const pieces: React.ReactNode[] = [];
  let cursor = 0;
  for (const a of marks) {
    if (a.startIndex < cursor) continue;
    pieces.push(text.slice(cursor, a.startIndex));
    pieces.push(
      <mark key={a.id} data-cat={a.category} className={`${s.mark} ${active === a.id ? s.markOn : ""}`}>
        {text.slice(a.startIndex, a.endIndex)}
      </mark>
    );
    cursor = a.endIndex;
  }
  pieces.push(text.slice(cursor));

  return (
    <div className={s.cols}>
      <div>
        <div ref={boxRef} className={s.scripture} onClick={onTextClick}>
          {pieces}
        </div>
        {answer}
      </div>

      <aside ref={notesRef} aria-label="Poznámky" data-guide-chrome>
        {marks.length === 0 ? (
          <>
            <p className={s.hint}>
              <b>Označuj při čtení.</b> Vyber slovo, které tě zastaví, nebo označ kus věty. Z poznámek pak složíš
              kázání.
            </p>
            <ul className={s.legend}>
              {annotationCategories.map((c) => (
                <li key={c.id} data-cat={c.id}>
                  <b>{c.name}</b>
                  {c.hint}
                </li>
              ))}
            </ul>
          </>
        ) : (
          marks.map((a) => (
            <div
              key={a.id}
              data-note={a.id}
              data-cat={a.category}
              className={`${s.note} ${active === a.id ? s.noteOn : ""}`}
              onClick={() => setActive(a.id)}
            >
              <div className={s.tag}>
                <b>{annotationCategories.find((c) => c.id === a.category)?.name}</b>
              </div>
              <h3>{a.selectedText}</h3>
              <GrowTextarea
                aria-label={`Poznámka k „${a.selectedText}“`}
                placeholder="Co tě u toho napadá?"
                value={a.note}
                autoFocus={fresh === a.id}
                onFocus={() => setActive(a.id)}
                onChange={(e) => onUpdateNote(a.id, e.target.value)}
              />
              <button type="button" className={s.del} onClick={() => onRemove(a.id)}>
                Smazat
              </button>
            </div>
          ))
        )}
      </aside>

      {pending && (
        <NotePicker
          position={pending.at}
          onClose={close}
          onSelect={choose}
          onAsk={() => {
            onAsk(text.slice(pending.start, pending.end));
            finish();
          }}
        />
      )}
    </div>
  );
}
