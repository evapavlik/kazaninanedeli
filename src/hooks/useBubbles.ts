"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { phases } from "@/data/phases";
import type { SermonArtifacts } from "./useSermonArtifacts";
import type { TranslationNote } from "./useTranslationNotes";
import { AI_NOTES_KEY, type AiNote } from "./useAiNotes";
import { useLocalStorage } from "./useLocalStorage";
import { DESK_KEY, sourcesOf, type DeskBlock } from "@/lib/desk";
import {
  READING_KEYS,
  annotationsKey,
  readingSlotKey,
  type ReadingSlot,
} from "@/lib/sunday-storage";

const READING_LABELS: Record<string, string> = {
  first: "1. čtení",
  second: "2. čtení",
  gospel: "Evangelium",
};

/**
 * A "bubble" is one piece of material gathered during preparation: a mark in
 * the text, a note, an answer. In the notebook it is laid on the desk, where
 * it waits among the preacher's own sentences to be written out.
 */

export type BubbleSource = "annotation" | "notebook" | "artifact";
export type BubbleCategory =
  | "keyword"
  | "actor"
  | "tension"
  | "question"
  | "notebook"
  | "artifact";

export interface Bubble {
  /** Stable ID across reloads so consumed-state persists. */
  id: string;
  source: BubbleSource;
  category: BubbleCategory;
  /** Short kind label shown on the card, e.g. "Klíčové slovo", "Zápisník · Kontext". */
  tag: string;
  /** Optional title (for annotations: the quoted text in uvozovky). */
  title?: string;
  /** Main body text. For a mark without a note this is the quote itself. */
  body: string;
  /** Marked words, without quotation marks. */
  quote?: string;
  /** What it is: „Klíčové slovo", or the question an answer belongs to. */
  label: string;
  /** Which pass it comes from: „Čtení", „Kontext", „Výklad"… */
  pass: string;
  /** Where it was found: „Evangelium, J 1,1–18". */
  where?: string;
}

interface AnnotationItem {
  id: string;
  selectedText: string;
  category: string;
  note: string;
  step?: string;
}

interface AnnotationStore {
  textHash: string;
  annotations: AnnotationItem[];
}

const CONSUMED_KEY = "kazani-bubbles-consumed";

/** Labels for annotation categories (matches annotation-categories.ts). */
const ANNOTATION_LABELS: Record<string, { label: string; category: BubbleCategory }> = {
  keyword: { label: "Klíčové slovo", category: "keyword" },
  actor: { label: "Osoby a děje", category: "actor" },
  tension: { label: "Zlom / napětí", category: "tension" },
  question: { label: "Otázka", category: "question" },
};

/** Human-friendly labels for artifact fields. */
const ARTIFACT_FIELD_LABELS: Partial<Record<keyof SermonArtifacts, string>> = {
  personalSituation: "Co mě trápí/těší",
  expectations: "Očekávání od textu",
  overallImpression: "Celkový dojem z textu",
  author: "Autor a adresát",
  historicalContext: "Historické pozadí",
  liturgicalConnection: "Liturgický kontext",
  centralIdea: "Centrální myšlenka",
  listenerSituation: "Situace posluchačů",
  textListenerBridge: "Most text–život",
  illustrations: "Ilustrace",
  takeaway: "Co si odnést",
  sermonThesis: "Teze kázání",
  outlinePoints: "Osnova",
  intro: "Úvod",
  conclusion: "Závěr",
  sermonText: "Celé kázání",
};

/**
 * Artifact fields that become draggable bubbles. This includes the planning
 * pieces from the Stavba sub-step (thesis, outline, intro, conclusion) so the
 * preacher can pull them into the final „Celý text kázání" in Formulace.
 * We deliberately exclude `sermonText` itself — you can't drag the final text
 * back into its own field.
 */
const ARTIFACT_FIELDS_AS_BUBBLES: (keyof SermonArtifacts)[] = [
  "personalSituation",
  "expectations",
  "overallImpression",
  "author",
  "historicalContext",
  "liturgicalConnection",
  "centralIdea",
  "listenerSituation",
  "textListenerBridge",
  "illustrations",
  "takeaway",
  // Planning pieces from Stavba — pull them into the final prose
  "sermonThesis",
  "outlinePoints",
  "intro",
  "conclusion",
];

function safeParse<T>(raw: string | null, fallback: T): T {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Annotations from every reading of the Sunday, each tagged with where it was
 * made. The preacher reads the first reading, the epistle and the gospel in
 * turn and marks words in each; when she comes back to the notebook, the one
 * thing she needs to know about a mark is which text it came from.
 */
function readAnnotations(): (AnnotationItem & { where: string })[] {
  if (typeof window === "undefined") return [];
  const out: (AnnotationItem & { where: string })[] = [];
  for (const key of READING_KEYS) {
    const store = safeParse<AnnotationStore | null>(localStorage.getItem(annotationsKey(key)), null);
    if (!store?.annotations?.length) continue;
    const slot = safeParse<ReadingSlot | null>(localStorage.getItem(readingSlotKey(key)), null);
    const where = [READING_LABELS[key], slot?.reference].filter(Boolean).join(", ");
    for (const a of store.annotations) out.push({ ...a, where });
  }
  // Pre-slot store — a page showing a single text, or state from before slots.
  const legacy = safeParse<AnnotationStore | null>(localStorage.getItem("kazani-annotations"), null);
  for (const a of legacy?.annotations ?? []) out.push({ ...a, where: "" });
  return out;
}

function readTranslationNotes(): TranslationNote[] {
  if (typeof window === "undefined") return [];
  const raw = safeParse<TranslationNote[]>(
    localStorage.getItem("kazani-translation-notes"),
    []
  );
  return Array.isArray(raw) ? raw : [];
}

function readAiNotes(): AiNote[] {
  if (typeof window === "undefined") return [];
  const raw = safeParse<AiNote[]>(localStorage.getItem(AI_NOTES_KEY), []);
  return Array.isArray(raw) ? raw : [];
}

function readArtifacts(): SermonArtifacts | null {
  if (typeof window === "undefined") return null;
  return safeParse<SermonArtifacts | null>(
    localStorage.getItem("kazani-artifacts"),
    null
  );
}

/** The step an artifact field is asked in, by its short name. */
const FIELD_PASS: Record<string, string> = {};
const STEP_NAME: Record<string, string> = {};
/** Passes in the order the guide goes through them. */
const PASS_ORDER: string[] = [];
for (const phase of phases) {
  for (const sub of phase.subSteps) {
    const name = sub.shortTitle ?? sub.title;
    STEP_NAME[sub.slug] = name;
    PASS_ORDER.push(name);
    for (const item of sub.flow) if (item.type === "artifact") FIELD_PASS[item.field] = name;
  }
}

function readNotepad(slug: string): string {
  if (typeof window === "undefined") return "";
  return safeParse<string>(localStorage.getItem(`kazani-notes-${slug}`), "");
}

/** Enumerate all sub-step slugs from phases config. */
function allSubSlugs(): { slug: string; phaseTitle: string; subTitle: string }[] {
  const out: { slug: string; phaseTitle: string; subTitle: string }[] = [];
  for (const phase of phases) {
    for (const sub of phase.subSteps ?? []) {
      out.push({ slug: sub.slug, phaseTitle: phase.title, subTitle: sub.title });
    }
  }
  return out;
}

function buildBubbles(): Bubble[] {
  const bubbles: Bubble[] = [];

  // Annotations
  for (const a of readAnnotations()) {
    const meta = ANNOTATION_LABELS[a.category] ?? {
      label: "Zvýraznění",
      category: "keyword" as BubbleCategory,
    };
    // If the preacher wrote a note, the body is the note; otherwise body = quoted text.
    const body = a.note.trim() || a.selectedText;
    bubbles.push({
      id: `ann-${a.id}`,
      source: "annotation",
      category: meta.category,
      tag: a.where ? `${meta.label} · ${a.where}` : meta.label,
      title: a.note.trim() ? `„${a.selectedText}"` : undefined,
      body,
      quote: a.selectedText,
      label: meta.label,
      pass: STEP_NAME[a.step ?? "cteni"] ?? STEP_NAME.cteni,
      where: a.where || undefined,
    });
  }

  // Notes made while comparing translations. A marked phrase behaves like an
  // annotation (it has a category and a quote); a note about the whole verse is
  // a notebook entry, since it is a thought rather than a highlight.
  for (const n of readTranslationNotes()) {
    const verse = n.chapter ? `${n.chapter},${n.verse}` : `${n.verse}`;
    const where = `${n.sourceLabel} ${verse}`;
    if (n.quote && n.category) {
      const meta = ANNOTATION_LABELS[n.category] ?? {
        label: "Zvýraznění",
        category: "keyword" as BubbleCategory,
      };
      bubbles.push({
        id: `tr-${n.id}`,
        source: "annotation",
        category: meta.category,
        tag: `${meta.label} · ${where}`,
        title: `„${n.quote}"`,
        body: n.note.trim() || n.quote,
        quote: n.quote,
        label: meta.label,
        pass: "Překlady",
        where: `${n.sourceLabel}, verš ${verse}`,
      });
    } else {
      bubbles.push({
        id: `tr-${n.id}`,
        source: "notebook",
        category: "notebook",
        tag: `Překlady · verš ${verse}`,
        body: n.note,
        label: "Poznámka k verši",
        pass: "Překlady",
        where: `verš ${verse}`,
      });
    }
  }

  // What the companion said and the preacher kept. A term explanation is a
  // notebook entry about a word; a mirror is a notebook entry about the week;
  // feedback is a notebook entry about the sermon text.
  for (const n of readAiNotes()) {
    const where = [n.readingLabel, n.reference].filter(Boolean).join(" · ");
    bubbles.push({
      id: `ai-${n.id}`,
      source: "notebook",
      category: "notebook",
      tag:
        n.kind === "term"
          ? `Pojem${where ? ` · ${where}` : ""}`
          : n.kind === "feedback"
            ? "Zpětná vazba ke kázání"
            : "Zrcadlo",
      title: n.kind === "term" && n.term ? `„${n.term}"` : undefined,
      body: n.text,
      label: n.kind === "term" ? (n.term ?? "Pojem") : n.kind === "feedback" ? "Zpětná vazba" : "Zrcadlo",
      pass: "Od průvodce",
      where: [n.readingLabel, n.reference].filter(Boolean).join(", ") || undefined,
    });
  }

  // Notepads per sub-step
  for (const { slug, subTitle } of allSubSlugs()) {
    const content = readNotepad(slug).trim();
    if (!content) continue;
    bubbles.push({
      id: `note-${slug}`,
      source: "notebook",
      category: "notebook",
      tag: `Zápisník · ${subTitle}`,
      body: content,
      label: "Poznámka",
      pass: STEP_NAME[slug],
    });
  }

  // Artifact answers
  const artifacts = readArtifacts();
  if (artifacts) {
    for (const field of ARTIFACT_FIELDS_AS_BUBBLES) {
      const value = (artifacts[field] ?? "").trim();
      if (!value) continue;
      bubbles.push({
        id: `art-${field}`,
        source: "artifact",
        category: "artifact",
        tag: `Odpověď · ${ARTIFACT_FIELD_LABELS[field] ?? field}`,
        body: value,
        label: ARTIFACT_FIELD_LABELS[field] ?? field,
        pass: FIELD_PASS[field] ?? STEP_NAME.cteni,
      });
    }
  }

  const order = (b: Bubble) => (PASS_ORDER.includes(b.pass) ? PASS_ORDER.indexOf(b.pass) : PASS_ORDER.length);
  return bubbles.sort((a, b) => order(a) - order(b));
}

const NOBODY: string[] = [];
const EMPTY_DESK: DeskBlock[] = [];

/**
 * Everything gathered so far, and which of it is already in the sermon. The
 * notes live in several stores written by unrelated components, so they are
 * re-read whenever any of them changes.
 */
export function useBubbles() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [desk] = useLocalStorage<DeskBlock[]>(DESK_KEY, EMPTY_DESK);
  // Notes whose paragraph was merged or deleted while writing. Kept until returned.
  const [consumed, setConsumed] = useLocalStorage<string[]>(CONSUMED_KEY, NOBODY);

  useEffect(() => {
    const read = () => setBubbles(buildBubbles());
    read();
    const events = ["kazani:local-storage", "kazani:bubbles-refresh", "storage"];
    events.forEach((e) => window.addEventListener(e, read));
    return () => events.forEach((e) => window.removeEventListener(e, read));
  }, []);

  const usedIds = useMemo(
    () => new Set([...consumed, ...(Array.isArray(desk) ? desk : []).flatMap((b) => sourcesOf(b).map((n) => n.id))]),
    [consumed, desk]
  );

  /** Offer a used note again. */
  const restore = useCallback((id: string) => setConsumed((prev) => prev.filter((c) => c !== id)), [setConsumed]);

  /** Remember notes as used although no paragraph on the desk carries them any more. */
  const consume = useCallback((ids: string[]) => setConsumed((prev) => [...new Set([...prev, ...ids])]), [setConsumed]);

  return { bubbles, usedIds, restore, consume };
}
