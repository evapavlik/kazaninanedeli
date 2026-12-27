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

export interface DeskBlock {
  id: string;
  /**
   * - own:   the preacher's words
   * - note:  one note waiting for its sentences (`text` is empty)
   * - draft: written by the companion, not accepted yet
   */
  state: "own" | "note" | "draft";
  text: string;
  sources: DeskSource[];
}

export const newId = () => Math.random().toString(36).slice(2, 10);
export const ownBlock = (text = ""): DeskBlock => ({ id: newId(), state: "own", text, sources: [] });
export const noteBlock = (source: DeskSource): DeskBlock => ({ id: newId(), state: "note", text: "", sources: [source] });

const paragraphs = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

/** The sermon as it reads now, without the notes that still wait. */
export const deskText = (blocks: DeskBlock[]) =>
  blocks
    .filter((b) => b.state !== "note")
    .flatMap((b) => paragraphs(b.text))
    .join("\n\n");

/** There is always an empty line at the end to write on. */
export function withTail(blocks: DeskBlock[]): DeskBlock[] {
  const last = blocks[blocks.length - 1];
  return last && last.state === "own" && !last.text && !last.sources.length ? blocks : [...blocks, ownBlock()];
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
  const notesIn = (from: number, to: number) => blocks.slice(from, to).filter((b) => b.state === "note");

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
      out.push(...notesIn(i, next), { ...blocks[next], state: "own", text: wanted[j] });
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
    const again = b.state === "draft" && b.id === only;
    if (b.state !== "note" && !again) {
      if (b.text.trim()) {
        parts.push({ kind: "text", text: b.text.trim() });
        joining = false;
      }
      continue;
    }
    const write = only ? b.id === only : true;
    const notes = b.sources.map((n) => (n.quote ? `„${n.quote}“ ${n.text}`.trim() : n.text));
    const last = parts[parts.length - 1];
    // Notes side by side are one thought, so they are one place to write.
    if (write && joining && last?.kind === "notes") {
      last.notes.push(...notes);
      places[places.length - 1].push(b.id);
    } else {
      parts.push({ kind: "notes", notes, write, ...(again ? { previous: b.text } : {}) });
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
    const draft: DeskBlock = {
      id: taken[0].id,
      state: "draft",
      text: texts[i],
      sources: taken.flatMap((b) => b.sources),
    };
    next = [...next.slice(0, at), draft, ...next.slice(at).filter((b) => !ids.includes(b.id))];
  });
  return next;
}
