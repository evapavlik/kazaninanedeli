import { newId, ownBlock, type DeskBlock, type DeskEdit, type DeskSource } from "./desk";
import type { Passage } from "./passages";
import { countWords, duration } from "./sermon-chat";

/**
 * The desk drawn into one editable surface and read back from it. The browser
 * does the typing; this keeps the DOM and the blocks saying the same thing.
 *
 *   <p data-block>            a paragraph of the sermon
 *     <span data-edit>        an offered change: <del>, <ins> and its buttons
 *   <div data-block data-note>  a note waiting for its sentences
 */

export interface DeskStyles {
  card: string;
  ops: string;
  strong: string;
  offer: string;
}

/** What each element was drawn from or last read as; an unchanged one is left alone, caret and all. */
const drawn = new WeakMap<Element, string>();
const signature = (b: DeskBlock) => JSON.stringify([b.state, b.text, b.edits ?? []]);

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = "") => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
const button = (action: string, label: string, className = "") => {
  const b = el("button", className, label);
  b.type = "button";
  b.dataset.do = action;
  return b;
};

function drawEdit(e: DeskEdit, original: string, s: DeskStyles): HTMLElement {
  const span = el("span", s.offer);
  span.dataset.edit = e.id;
  if (original) span.append(el("del", "", original));
  if (e.text) span.append(el("ins", "", e.text));
  const ops = el("span", s.ops);
  ops.contentEditable = "false";
  const cut = !e.text;
  ops.append(
    button("keep", cut ? "Vypustit" : "Nechat", s.strong),
    button("drop", cut ? "Ponechat" : e.fromNotes ? "Zpět na poznámky" : "Zahodit")
  );
  if (e.fromNotes) ops.append(button("again", "Zkusit jinak"));
  const more = countWords(e.text) - countWords(original);
  if (more > 0) ops.append(el("span", "", `+${duration(more)}`));
  span.append(ops);
  return span;
}

function draw(b: DeskBlock, category: string, s: DeskStyles): HTMLElement {
  if (b.state === "note") {
    const card = el("div", s.card);
    card.contentEditable = "false";
    card.draggable = true;
    card.dataset.note = "";
    card.dataset.cat = category;
    const body = el("p");
    const { quote, text } = b.sources[0];
    if (quote) body.append(el("b", "", quote), " ");
    body.append(text);
    const ops = el("div");
    ops.append(
      button("one", "Dopsat jen tohle"),
      button("up", "Posunout výš"),
      button("back", "Vrátit mezi poznámky")
    );
    card.append(body, ops);
    return card;
  }
  const p = el("p");
  let from = 0;
  for (const e of [...(b.edits ?? [])].sort((x, y) => x.at - y.at)) {
    if (e.at > from) p.append(b.text.slice(from, e.at));
    p.append(drawEdit(e, b.text.slice(e.at, e.at + e.del), s));
    from = e.at + e.del;
  }
  if (from < b.text.length) p.append(b.text.slice(from));
  if (!p.childNodes.length) p.append(el("br"));
  return p;
}

/** Bring the surface in line with the blocks, touching only what differs. */
export function drawDesk(root: HTMLElement, blocks: DeskBlock[], categoryOf: (id: string) => string, s: DeskStyles) {
  const present = new Map([...root.children].map((c) => [(c as HTMLElement).dataset.block, c]));
  const wanted = blocks.map((b) => {
    const sig = signature(b);
    const old = present.get(b.id);
    if (old && drawn.get(old) === sig) return old;
    const node = draw(b, b.state === "note" ? categoryOf(b.sources[0].id) : "", s);
    node.dataset.block = b.id;
    drawn.set(node, sig);
    return node;
  });
  const keep = new Set<Node>(wanted);
  for (const c of [...root.childNodes]) if (!keep.has(c)) c.remove();
  wanted.forEach((node, i) => {
    if (root.childNodes[i] !== node) root.insertBefore(node, root.childNodes[i] ?? null);
  });
}

/** Walk the paragraph's own text: what is hers, including words an offer would replace. */
function ownText(node: Node, visit: (n: Text | HTMLBRElement) => void) {
  for (const c of node.childNodes) {
    if (c instanceof Text || c instanceof HTMLBRElement) visit(c);
    else if (c instanceof HTMLElement && c.tagName !== "INS" && c.contentEditable !== "false") ownText(c, visit);
  }
}

/** Read the surface back. `lost` are notes whose paragraph is gone although their words may live on. */
export function readSurface(root: HTMLElement, before: DeskBlock[]): { blocks: DeskBlock[]; lost: string[] } {
  const known = new Map(before.map((b) => [b.id, b]));
  const edits = new Map(before.flatMap((b) => (b.edits ?? []).map((e) => [e.id, e] as const)));
  const seen = new Set<string>();
  const blocks: DeskBlock[] = [];

  for (const node of [...root.childNodes]) {
    if (!(node instanceof HTMLElement)) {
      if (node.textContent?.trim()) {
        // Text typed straight into the surface gets a paragraph.
        const p = el("p");
        node.replaceWith(p);
        p.append(node);
        const b = ownBlock(node.textContent);
        p.dataset.block = b.id;
        drawn.set(p, signature(b));
        blocks.push(b);
      }
      continue;
    }
    const old = known.get(node.dataset.block ?? "");
    if (node.dataset.note !== undefined) {
      if (old && !seen.has(old.id)) {
        blocks.push(old);
        seen.add(old.id);
      }
      continue;
    }
    // Enter copies the attributes, so the second half needs a name of its own.
    const id = old && !seen.has(old.id) ? old.id : newId();
    seen.add(id);
    node.dataset.block = id;

    let text = "";
    const offers: DeskEdit[] = [];
    const taken: DeskSource[] = (node.dataset.taken ?? "").split(" ").flatMap((e) => edits.get(e)?.sources ?? []);
    delete node.dataset.taken;
    const walk = (parent: Node) => {
      for (const c of parent.childNodes) {
        if (c instanceof Text) text += c.data;
        else if (c instanceof HTMLBRElement) text += "\n";
        else if (c instanceof HTMLElement) {
          const edit = edits.get(c.dataset.edit ?? "");
          if (edit) {
            const del = c.querySelector("del")?.textContent ?? "";
            const ins = c.querySelector("ins")?.textContent ?? "";
            offers.push({ ...edit, at: text.length, del: del.length, text: ins });
            text += del;
          } else if (c.contentEditable !== "false") walk(c);
        }
      }
    };
    walk(node);
    // The break that holds an empty line open is not text.
    if (node.lastChild instanceof HTMLBRElement) text = text.slice(0, -1);
    const block: DeskBlock = {
      id,
      state: "own",
      text,
      sources: [...(id === old?.id ? old.sources : []), ...taken],
      ...(offers.length ? { edits: offers } : {}),
    };
    drawn.set(node, signature(block));
    blocks.push(block);
  }

  const held = new Set(blocks.flatMap((b) => b.sources.map((n) => n.id)));
  const lost = before
    .filter((b) => b.state === "own")
    .flatMap((b) => b.sources.map((n) => n.id))
    .filter((id) => !held.has(id));
  return { blocks, lost };
}

/** Writing into an offer makes it hers: the wrapping goes, the caret stays. */
export function adoptOffer(root: HTMLElement) {
  const selection = getSelection();
  const at = selection?.anchorNode;
  const ins = (at instanceof Element ? at : at?.parentElement)?.closest("ins");
  const offer = ins?.closest<HTMLElement>("[data-edit]");
  if (selection && at && ins && offer && root.contains(offer)) {
    const offset = selection.anchorOffset;
    const p = offer.closest<HTMLElement>("[data-block]");
    if (p) p.dataset.taken = [p.dataset.taken, offer.dataset.edit].filter(Boolean).join(" ");
    offer.replaceWith(...ins.childNodes);
    if (root.contains(at)) selection.collapse(at, offset);
  }
  // Deleting across an offer can leave its buttons, or only its struck-out words.
  for (const o of root.querySelectorAll<HTMLElement>("[data-edit]")) {
    if (!o.querySelector("[data-do]")) o.replaceWith(...[...o.children].flatMap((c) => [...c.childNodes]));
    else if (!o.querySelector("ins")?.textContent?.trim() && !o.querySelector("del")?.textContent) o.remove();
  }
}

export const blockElement = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`[data-block="${CSS.escape(id)}"]`);

/** A range over the paragraph's own text. */
export function rangeIn(p: HTMLElement, start: number, end: number): Range {
  const range = document.createRange();
  range.selectNodeContents(p);
  range.collapse(true);
  let pos = 0;
  let open = false;
  ownText(p, (n) => {
    const length = n instanceof Text ? n.length : 1;
    const put = (offset: number, which: "setStart" | "setEnd") => {
      if (n instanceof Text) range[which](n, offset - pos);
      else range[which](n.parentNode!, [...n.parentNode!.childNodes].indexOf(n));
    };
    if (!open && start <= pos + length) {
      put(start, "setStart");
      open = true;
    }
    if (open && end >= pos && end <= pos + length) put(end, "setEnd");
    pos += length;
  });
  return range;
}

/** Stretch a selection to whole words. */
export function wholeWords(range: Range): Range {
  const word = /[\p{L}\d]/u;
  const { startContainer: a, endContainer: b } = range;
  if (a instanceof Text) {
    let i = range.startOffset;
    while (i > 0 && word.test(a.data[i - 1]) && word.test(a.data[i] ?? "")) i--;
    range.setStart(a, i);
  }
  if (b instanceof Text) {
    let i = range.endOffset;
    while (i > 0 && i < b.length && word.test(b.data[i - 1]) && word.test(b.data[i])) i++;
    range.setEnd(b, i);
  }
  return range;
}

/** The passage as it is drawn: her own words piece by piece, so offers inside keep their colour. */
export function passageRanges(root: HTMLElement, { block, start, end }: Pick<Passage, "block" | "start" | "end">): Range[] {
  const p = blockElement(root, block);
  if (!p) return [];
  const ranges: Range[] = [];
  let pos = 0;
  ownText(p, (n) => {
    const length = n instanceof Text ? n.length : 1;
    const from = Math.max(start, pos);
    const to = Math.min(end, pos + length);
    if (n instanceof Text && from < to) {
      const range = document.createRange();
      range.setStart(n, from - pos);
      range.setEnd(n, to - pos);
      ranges.push(range);
    }
    pos += length;
  });
  return ranges;
}

/** Which paragraphs a selection covers, and where in each. */
export function passagesIn(root: HTMLElement, range: Range, blocks: DeskBlock[]): Passage[] {
  const known = new Map(blocks.map((b) => [b.id, b]));
  return [...root.querySelectorAll<HTMLElement>("p[data-block]")].flatMap((p) => {
    const b = known.get(p.dataset.block!);
    if (!b || !range.intersectsNode(p)) return [];
    const part = document.createRange();
    part.selectNodeContents(p);
    if (range.compareBoundaryPoints(Range.START_TO_START, part) > 0) part.setStart(range.startContainer, range.startOffset);
    if (range.compareBoundaryPoints(Range.END_TO_END, part) < 0) part.setEnd(range.endContainer, range.endOffset);

    /** How much of her own text stands before a point. */
    const offset = (container: Node, at: number) => {
      const point = document.createRange();
      point.setStart(container, at);
      let count = 0;
      ownText(p, (n) => {
        if (n === container) count += at;
        else if (point.comparePoint(n.parentNode!, [...n.parentNode!.childNodes].indexOf(n as ChildNode)) < 0)
          count += n instanceof Text ? n.length : 1;
      });
      return Math.min(count, b.text.length);
    };
    let start = offset(part.startContainer, part.startOffset);
    let end = offset(part.endContainer, part.endOffset);
    while (start < end && /\s/.test(b.text[start])) start++;
    while (end > start && /\s/.test(b.text[end - 1])) end--;
    if (start === end) {
      // Only words of an offer: the place it stands for, or the words it would replace.
      const offer = b.edits?.find((e) => start >= e.at && start <= e.at + e.del);
      if (!offer || !countWords(part.toString())) return [];
      start = offer.at;
      end = offer.at + offer.del;
    }
    return [{ block: b.id, text: b.text, start, end }];
  });
}
