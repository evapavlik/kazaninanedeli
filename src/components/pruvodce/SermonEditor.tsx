"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import type { DeskBlock } from "@/lib/desk";
import { adoptOffer, drawDesk, readSurface } from "@/lib/desk-dom";
import s from "./notebook.module.css";

export type SurfaceAction = "keep" | "drop" | "again" | "one" | "up" | "back";

interface SermonEditorProps {
  rootRef: RefObject<HTMLDivElement | null>;
  blocks: DeskBlock[];
  readOnly: boolean;
  categoryOf: (noteId: string) => string;
  /** Called before the text changes, so the step can be taken back. */
  onBeforeType: () => void;
  onRead: (read: (before: DeskBlock[]) => { blocks: DeskBlock[]; lost: string[] }) => void;
  onHistory: (direction: "undo" | "redo") => void;
  onAction: (action: SurfaceAction, block: string, edit?: string) => void;
}

const STYLES = { card: s.card, ops: s.ops, strong: s.strong, offer: s.offer };

/**
 * The sermon as one continuous text. React owns the empty surface only; what
 * is inside is drawn from the blocks and read back after every keystroke.
 */
export default function SermonEditor(props: SermonEditorProps) {
  const { rootRef, blocks, readOnly, categoryOf } = props;
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  useLayoutEffect(() => {
    if (rootRef.current) drawDesk(rootRef.current, blocks, categoryOf, STYLES);
  }, [rootRef, blocks, categoryOf]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    document.execCommand("defaultParagraphSeparator", false, "p");

    const read = () => latest.current.onRead((before) => readSurface(root, before));
    const beforeInput = (e: InputEvent) => {
      const type = e.inputType;
      if (type === "historyUndo" || type === "historyRedo") {
        e.preventDefault();
        latest.current.onHistory(type === "historyUndo" ? "undo" : "redo");
      } else if (type.startsWith("format") || type === "insertFromDrop" || type === "deleteByDrag") {
        e.preventDefault();
      } else latest.current.onBeforeType();
    };
    const input = (e: Event) => {
      // Moving the text node would break off an accent that is just being composed.
      if (!(e as InputEvent).isComposing) adoptOffer(root);
      read();
    };
    const composed = () => {
      adoptOffer(root);
      read();
    };
    const paste = (e: ClipboardEvent) => {
      e.preventDefault();
      (e.clipboardData?.getData("text/plain") ?? "").split(/\s*\n\s*/).forEach((line, i) => {
        if (i) document.execCommand("insertParagraph");
        if (line) document.execCommand("insertText", false, line);
      });
    };
    const keydown = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key !== "z" && key !== "y") return;
      e.preventDefault();
      latest.current.onHistory(key === "y" || e.shiftKey ? "redo" : "undo");
    };
    const click = (e: MouseEvent) => {
      const b = (e.target as Element).closest<HTMLElement>("[data-do]");
      const block = b?.closest<HTMLElement>("[data-block]")?.dataset.block;
      if (!b || !block || latest.current.readOnly) return;
      latest.current.onAction(b.dataset.do as SurfaceAction, block, b.closest<HTMLElement>("[data-edit]")?.dataset.edit);
    };
    root.addEventListener("beforeinput", beforeInput);
    root.addEventListener("input", input);
    root.addEventListener("compositionend", composed);
    root.addEventListener("paste", paste);
    root.addEventListener("keydown", keydown);
    root.addEventListener("click", click);
    return () => {
      root.removeEventListener("beforeinput", beforeInput);
      root.removeEventListener("input", input);
      root.removeEventListener("compositionend", composed);
      root.removeEventListener("paste", paste);
      root.removeEventListener("keydown", keydown);
      root.removeEventListener("click", click);
    };
  }, [rootRef]);

  const empty = blocks.every((b) => b.state === "own" && !b.text && !b.edits?.length);
  return (
    <div
      ref={rootRef}
      role="textbox"
      aria-multiline="true"
      aria-label="Text kázání"
      aria-readonly={readOnly}
      contentEditable={!readOnly}
      suppressContentEditableWarning
      tabIndex={0}
      className={`${s.surface} ${empty ? s.empty : ""}`}
      data-placeholder="Piš, nebo sem přesuň poznámky a poskládej si je, jak mají jít za sebou."
    />
  );
}
