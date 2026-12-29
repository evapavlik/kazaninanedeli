/** The conversation about the sermon: what is kept, and what travels to the companion. */

/** Starts with „kazani-", so it is archived and cleared together with its Sunday. */
export const CHAT_KEY = "kazani-sermon-chat";

/** A place worth working on, as the companion names it. */
export interface ChatPlace {
  /** The block on the desk; its text may have changed since. */
  block: string;
  /** How the paragraph began, so the place can be named even after it is gone. */
  start: string;
  why: string;
  noteIds: string[];
  /** Asked when the place needs the preacher's own experience. */
  question: string;
  on: boolean;
}

export interface ChatMessage {
  id: string;
  who: "me" | "ai";
  text: string;
  /** Passages the message is about. */
  quotes?: string[];
  places?: ChatPlace[];
  /** The places have been sent to be written. */
  done?: boolean;
  /** Changes this answer put into the text. */
  edits?: string[];
  /** Changes that no longer found their place. */
  missed?: number;
}

export interface ChatRequest {
  sunday: string;
  readings: { label: string; reference: string; text: string }[];
  paragraphs: { text: string; offered?: string }[];
  passages: { paragraph: number; quote: string }[];
  notes: { id: string; text: string }[];
  preparation: string[];
  history: { who: "me" | "ai"; text: string }[];
  message: string;
  minutes: number;
}

export interface ChatAnswer {
  reply: string;
  places: { paragraph: number; why: string; noteIds: string[]; question: string }[];
  edits: {
    paragraph: number;
    mode: "append" | "insertAfter" | "replace" | "newParagraph";
    anchor: string;
    text: string;
    noteIds: string[];
  }[];
}

/** Ten minutes are enough; more makes the preacher hurry. */
export const GOAL = "10–15 minut";

/** ~130 words per minute for Czech speech. */
const WORDS_PER_MINUTE = 130;
export const countWords = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
export const minutesOf = (words: number) => Math.round(words / WORDS_PER_MINUTE);

/** „20 s", „1 min 10 s" */
export function duration(words: number): string {
  const s = Math.max(5, Math.round((words / WORDS_PER_MINUTE) * 12) * 5);
  if (s < 60) return `${s} s`;
  return `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}`;
}

export const plural = (n: number, one: string, few: string, many: string) =>
  `${n} ${n === 1 ? one : n > 1 && n < 5 ? few : many}`;

export const startOf = (text: string) => {
  const words = text.trim().split(/\s+/);
  const start = words.slice(0, 5).join(" ").replace(/[,.:;]$/, "");
  return words.length > 5 ? `${start}…` : start;
};
