import { newId, type DeskBlock } from "./desk";

/** A piece of one paragraph the chat talks about, as it stood when it was taken. */
export interface Passage {
  block: string;
  /** The paragraph's own text at that moment; later changes are measured against it. */
  text: string;
  start: number;
  end: number;
}

export interface Pin {
  id: string;
  /** A message about it has left, so the next selection starts afresh instead of joining it. */
  used: boolean;
  passages: Passage[];
}

/** Where a pin stands in the text right now. */
export interface PlacedPin {
  id: string;
  used: boolean;
  passages: (Passage & { quote: string })[];
}

/** Follow a passage through whatever happened to its paragraph since. */
export function follow({ text: old, start, end }: Pick<Passage, "text" | "start" | "end">, now: string): { start: number; end: number } {
  if (old === now) return { start, end };
  // Words added right behind a passage grew out of it. Asked first, because the
  // space between sentences lets the same addition look as if it came later.
  const added = now.length - old.length;
  if (added > 0 && end > start && now.startsWith(old.slice(0, end)) && now.endsWith(old.slice(end))) return { start, end: end + added };

  const most = Math.min(old.length, now.length);
  let head = 0;
  while (head < most && old[head] === now[head]) head++;
  let tail = 0;
  while (tail < most - head && old[old.length - 1 - tail] === now[now.length - 1 - tail]) tail++;
  const oldEnd = old.length - tail;
  const newEnd = now.length - tail;

  // Changed on both sides of it: the words themselves say where it is.
  if (head < start && end < oldEnd) {
    const at = now.indexOf(old.slice(start, end), head);
    if (at >= 0) return { start: at, end: at + end - start };
  }
  const shift = newEnd - oldEnd;
  return {
    start: start > head && start < oldEnd ? head : start >= oldEnd && end > start ? start + shift : start,
    end: end >= oldEnd ? end + shift : end > head ? newEnd : end,
  };
}

/** The pins as they stand in the text; a passage whose words are gone is left out. */
export function placePins(pins: Pin[], blocks: DeskBlock[]): PlacedPin[] {
  const known = new Map(blocks.map((b) => [b.id, b]));
  return pins.flatMap((pin) => {
    const passages = pin.passages.flatMap((p) => {
      const b = known.get(p.block);
      if (!b || b.state !== "own") return [];
      const { start, end } = follow(p, b.text);
      // Taken from an offer that is not part of the text yet.
      const offer = start === end ? b.edits?.find((e) => e.at === start) : undefined;
      const quote = (offer ? offer.text : b.text.slice(start, end)).replace(/\s+/g, " ").trim();
      return quote ? [{ block: b.id, text: b.text, start, end, quote }] : [];
    });
    return passages.length ? [{ id: pin.id, used: pin.used, passages }] : [];
  });
}

/** Add a passage to those waiting for a message; one that overlaps it gives way. */
export function addPin(placed: PlacedPin[], passages: Passage[], blocks: DeskBlock[]): Pin[] {
  const waiting = placed.filter(
    (pin) => !pin.used && !pin.passages.some((a) => passages.some((b) => a.block === b.block && a.start <= b.end && b.start <= a.end))
  );
  const order = new Map(blocks.map((b, i) => [b.id, i]));
  const rank = (p: Pin) => order.get(p.passages[0].block) ?? 0;
  return [...waiting, { id: newId(), used: false, passages }].sort(
    (a, b) => rank(a) - rank(b) || a.passages[0].start - b.passages[0].start
  );
}
