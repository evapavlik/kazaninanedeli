/**
 * The desk: the sermon while it is being put together. Notes laid out in the
 * order they should be heard stand among paragraphs that are already written.
 *
 * The sermon text itself stays in one place (the `sermonText` artifact), so
 * feedback, the minimal path and the Formulace step keep reading it. The desk
 * adds what plain text cannot say: which notes still wait for their sentences
 * and which paragraph grew out of which notes.
 */

export const DESK_KEY = "kazani-desk";

/** A note as it was when it was laid on the desk; the original may be deleted later. */
export interface DeskSource {
  id: string;
  quote?: string;
  text: string;
}

/** A change offered by the companion, standing in the paragraph until the preacher decides. */
export interface DeskEdit {
  id: string;
  /** Where in the paragraph's own text it belongs. */
  at: number;
  /** How many characters of the own text it would replace. */
  del: number;
  text: string;
  sources: DeskSource[];
  /** Written out of notes laid on the desk; turned down, it becomes those notes again. */
  fromNotes?: boolean;
}

export interface DeskBlock {
  id: string;
  /**
   * - own:  the preacher's words, possibly with offered changes in them
   * - note: one note waiting for its sentences (`text` is empty)
   */
  state: "own" | "note";
  text: string;
  /** Notes this block stands for, or grew out of. */
  sources: DeskSource[];
  edits?: DeskEdit[];
}

export const newId = () => Math.random().toString(36).slice(2, 10);
export const ownBlock = (text = ""): DeskBlock => ({ id: newId(), state: "own", text, sources: [] });
export const noteBlock = (source: DeskSource): DeskBlock => ({ id: newId(), state: "note", text: "", sources: [source] });

/** Sentences offered in place of notes, in a paragraph of their own. */
const offered = (text: string, sources: DeskSource[], fromNotes?: boolean): DeskBlock => ({
  ...ownBlock(),
  edits: [{ id: newId(), at: 0, del: 0, text, sources, ...(fromNotes ? { fromNotes } : {}) }],
});

/** Older desks kept written-out notes as „draft" blocks that already counted as sermon text. */
export const readDesk = (stored: unknown): DeskBlock[] =>
  (Array.isArray(stored) ? (stored as DeskBlock[]) : []).map((b) => (b.state === "note" ? b : { ...b, state: "own" }));

const paragraphs = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

/** The sermon as it stands: without waiting notes and without changes not accepted yet. */
export const deskText = (blocks: DeskBlock[]) =>
  blocks
    .filter((b) => b.state !== "note")
    .flatMap((b) => paragraphs(b.text))
    .join("\n\n");

/** A paragraph as it would read with everything offered in it accepted. */
export function withEdits(b: DeskBlock): string {
  let out = "";
  let from = 0;
  for (const e of [...(b.edits ?? [])].sort((x, y) => x.at - y.at)) {
    out += b.text.slice(from, e.at) + e.text;
    from = e.at + e.del;
  }
  return out + b.text.slice(from);
}

export const allEdits = (blocks: DeskBlock[]) => blocks.flatMap((b) => b.edits ?? []);

/** Every note the block holds: waiting, offered in new words, or already part of the text. */
export const sourcesOf = (b: DeskBlock) => [...b.sources, ...(b.edits ?? []).flatMap((e) => e.sources)];

/** Not part of the sermon text yet, only standing at its place in it. */
const floating = (b: DeskBlock) => b.state === "note" || (!b.text.trim() && !!b.edits?.length);

const withoutEdit = (b: DeskBlock, edits: DeskEdit[]): DeskBlock => {
  const next: DeskBlock = { ...b, edits };
  if (!edits.length) delete next.edits;
  return next;
};

/** Accept offered changes: they become plain text like the rest. */
export function keepEdits(blocks: DeskBlock[], ids: string[]): DeskBlock[] {
  return blocks.flatMap((block) => {
    let b = block;
    for (const id of ids) {
      const e = b.edits?.find((x) => x.id === id);
      if (!e) continue;
      const shift = e.text.length - e.del;
      const order = b.edits!.indexOf(e);
      b = withoutEdit(
        { ...b, text: b.text.slice(0, e.at) + e.text + b.text.slice(e.at + e.del), sources: [...b.sources, ...e.sources] },
        b
          .edits!.filter((x) => x !== e)
          .map((x) => (x.at > e.at || (x.at === e.at && block.edits!.findIndex((y) => y.id === x.id) > order) ? { ...x, at: x.at + shift } : x))
      );
    }
    if (b === block) return [b];
    const parts = b.edits ? [] : paragraphs(b.text);
    if (!b.edits && !parts.length) return [];
    return parts.length > 1 ? parts.map((text, i) => (i ? ownBlock(text) : { ...b, text })) : [b];
  });
}

/** Turn offered changes down: the text stays as it was and notes are notes again. */
export function dropEdits(blocks: DeskBlock[], ids: string[]): DeskBlock[] {
  return blocks.flatMap((b) => {
    const gone = (b.edits ?? []).filter((e) => ids.includes(e.id));
    if (!gone.length) return [b];
    const next = withoutEdit(b, b.edits!.filter((e) => !gone.includes(e)));
    const notes = gone.filter((e) => e.fromNotes).flatMap((e) => e.sources.map(noteBlock));
    return next.text.trim() || next.edits ? [...notes, next] : notes;
  });
}

/** One change as the companion describes it. */
export interface Proposal {
  block: string;
  mode: "append" | "insertAfter" | "replace" | "newParagraph";
  /** The words it follows, or the words it replaces, copied from the paragraph. */
  anchor: string;
  text: string;
  sources: DeskSource[];
}

/** Put proposals into the paragraphs. The text may have moved on since, so some may not find their place. */
export function addProposals(blocks: DeskBlock[], proposals: Proposal[]): { blocks: DeskBlock[]; ids: string[]; missed: number } {
  let next = blocks;
  let missed = 0;
  const ids: string[] = [];
  // Several new paragraphs after the same one keep the order they came in.
  const last = new Map<string, string>();
  for (const p of proposals) {
    const i = next.findIndex((b) => b.id === p.block);
    const b = next[i];
    const text = p.text.trim();
    if (!b || (!text && p.mode !== "replace")) {
      missed++;
      continue;
    }
    if (p.mode === "newParagraph") {
      const block = offered(text, p.sources);
      const after = next.findIndex((x) => x.id === (last.get(b.id) ?? b.id));
      next = [...next.slice(0, after + 1), block, ...next.slice(after + 1)];
      last.set(b.id, block.id);
      ids.push(block.edits![0].id);
      continue;
    }
    const anchor = p.anchor.trim();
    const found = anchor ? b.text.indexOf(anchor) : -1;
    const replace = p.mode === "replace";
    const end = b.text.trimEnd().length;
    // Additions that lost their place still belong to the paragraph; replacements do not.
    const at = replace ? found : p.mode === "insertAfter" && found >= 0 ? found + anchor.length : end;
    const del = replace ? anchor.length : 0;
    const clash = (b.edits ?? []).some((e) => (e.del > 0 || del > 0) && at < e.at + Math.max(e.del, 1) && e.at < at + Math.max(del, 1));
    if (at < 0 || clash || (replace && text === anchor)) {
      missed++;
      continue;
    }
    const before = b.text[at - 1];
    const after = b.text[at + del];
    const edit: DeskEdit = {
      id: newId(),
      at,
      del,
      text: text && `${before && !replace && !/\s/.test(before) ? " " : ""}${text}${after && !replace && !/[\s.,;:!?…“)]/.test(after) ? " " : ""}`,
      sources: p.sources,
    };
    ids.push(edit.id);
    next = next.map((x) => (x === b ? { ...b, edits: [...(b.edits ?? []), edit] } : x));
  }
  return { blocks: next, ids, missed };
}

/** There is always an empty line at the end to write on. */
export function withTail(blocks: DeskBlock[]): DeskBlock[] {
  const last = blocks[blocks.length - 1];
  return last && last.state === "own" && !last.text && !last.sources.length && !last.edits?.length ? blocks : [...blocks, ownBlock()];
}

/**
 * Bring the desk in line with a sermon text that was changed elsewhere (in the
 * Formulace step, by accepting additions…). Unchanged paragraphs keep their
 * block, a rewritten one keeps its place, and waiting notes are never lost.
 */
export function syncDesk(blocks: DeskBlock[], sermonText: string): DeskBlock[] {
  const wanted = paragraphs(sermonText);
  if (deskText(blocks) === wanted.join("\n\n")) return blocks;

  const matches = (b: DeskBlock, at: number): number => {
    if (b.state === "note") return 0;
    const own = paragraphs(b.text);
    return own.length && own.every((p, i) => wanted[at + i] === p) ? own.length : 0;
  };
  const notesIn = (from: number, to: number) => blocks.slice(from, to).filter(floating);

  const out: DeskBlock[] = [];
  let i = 0;
  for (let j = 0; j < wanted.length; ) {
    const same = blocks.findIndex((b, k) => k >= i && matches(b, j) > 0);
    if (same >= 0) {
      out.push(...notesIn(i, same), blocks[same]);
      j += matches(blocks[same], j);
      i = same + 1;
      continue;
    }
    const next = blocks.findIndex((b, k) => k >= i && b.state !== "note" && b.text.trim() !== "");
    const comesLater = next >= 0 && wanted.some((_, k) => k > j && matches(blocks[next], k) > 0);
    if (next >= 0 && !comesLater) {
      out.push(...notesIn(i, next), { id: blocks[next].id, state: "own", text: wanted[j], sources: blocks[next].sources });
      i = next + 1;
    } else {
      out.push(ownBlock(wanted[j]));
    }
    j++;
  }
  return [...out, ...notesIn(i, blocks.length)];
}

export type ComposePart =
  | { kind: "text"; text: string }
  | { kind: "notes"; notes: string[]; write: boolean; previous?: string };

/** The desk as the companion reads it, and which blocks each place to write stands for. */
export function composeRequest(blocks: DeskBlock[], only?: string): { parts: ComposePart[]; places: string[][] } {
  const parts: ComposePart[] = [];
  const places: string[][] = [];
  let joining = false;
  for (const b of blocks) {
    const again = b.state === "own" && b.id === only && !!b.edits?.every((e) => e.fromNotes);
    if (b.state !== "note" && !again) {
      const text = withEdits(b).trim();
      if (text) {
        parts.push({ kind: "text", text });
        joining = false;
      }
      continue;
    }
    const write = only ? b.id === only : true;
    const notes = sourcesOf(b).map((n) => (n.quote ? `„${n.quote}“ ${n.text}`.trim() : n.text));
    const last = parts[parts.length - 1];
    // Notes side by side are one thought, so they are one place to write.
    if (write && joining && last?.kind === "notes") {
      last.notes.push(...notes);
      places[places.length - 1].push(b.id);
    } else {
      parts.push({ kind: "notes", notes, write, ...(again ? { previous: withEdits(b) } : {}) });
      if (write) places.push([b.id]);
    }
    joining = write;
  }
  return { parts, places };
}

/** Split the streamed answer („## 1", text, „## 2", text…) by place, starting from zero. */
export function splitPlaces(raw: string): string[] {
  const out: string[] = [];
  const pieces = raw.split(/^##\s*(\d+)[^\n]*$/m);
  for (let i = 1; i < pieces.length; i += 2) out[Number(pieces[i]) - 1] = (pieces[i + 1] ?? "").trim();
  return out;
}

/** Put the written text in place of the notes it came from. Places without text stay as they were. */
export function applyPlaces(blocks: DeskBlock[], places: string[][], texts: string[]): DeskBlock[] {
  let next = blocks;
  places.forEach((ids, i) => {
    const at = next.findIndex((b) => ids.includes(b.id));
    if (!texts[i] || at < 0) return;
    const taken = next.filter((b) => ids.includes(b.id));
    const draft = { ...offered(texts[i], taken.flatMap(sourcesOf), true), id: taken[0].id };
    // The same name for as long as it is being written.
    draft.edits![0].id = `${draft.id}-w`;
    next = [...next.slice(0, at), draft, ...next.slice(at).filter((b) => !ids.includes(b.id))];
  });
  return next;
}
