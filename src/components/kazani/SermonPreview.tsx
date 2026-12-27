"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import PageFrame, { Row, type PageFrameProps } from "@/components/page/PageFrame";
import s from "@/components/page/page.module.css";
import GrowTextarea from "@/components/pruvodce/GrowTextarea";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSermonArtifacts, type SermonArtifacts } from "@/hooks/useSermonArtifacts";

type Key = keyof SermonArtifacts;

/** In the order they are read. Fields with a prompt stay visible while empty. */
const FIELDS: { key: Key; label: string; prompt?: string }[] = [
  { key: "sermonThesis", label: "Hlavní myšlenka kázání", prompt: "Formuluj hlavní myšlenku kázání jednou větou…" },
  { key: "centralIdea", label: "Centrální myšlenka textu" },
  { key: "listenerSituation", label: "Situace posluchačů" },
  { key: "textListenerBridge", label: "Most text — život" },
  { key: "takeaway", label: "Co si odnést" },
  { key: "intro", label: "Úvod", prompt: "Jak vtáhneš posluchače?" },
  { key: "outlinePoints", label: "Osnova", prompt: "1. První bod\n2. Druhý bod\n3. Třetí bod" },
  { key: "illustrations", label: "Ilustrace a příběhy" },
  { key: "conclusion", label: "Závěr", prompt: "Jak shrneš a pošleš dál?" },
  { key: "sermonText", label: "Text kázání" },
];

const BACKGROUND: { label: string; items: [Key, string][] }[] = [
  {
    label: "Osobní kontext",
    items: [
      ["personalSituation", "Situace"],
      ["expectations", "Očekávání"],
      ["overallImpression", "Dojem z textu"],
    ],
  },
  {
    label: "Kontext textu",
    items: [
      ["author", "Autor"],
      ["historicalContext", "Historické pozadí"],
      ["liturgicalConnection", "Liturgický kontext"],
    ],
  },
];

const subscribeNever = () => () => {};

export default function SermonPreview({ season }: Pick<PageFrameProps, "season">) {
  const { artifacts, updateField } = useSermonArtifacts();
  const [bibleRef] = useLocalStorage<string>("kazani-bible-ref", "");
  /** The open field and what it said before, for Escape. */
  const [editing, setEditing] = useState<{ key: Key; before: string } | null>(null);
  // The preparation is known only in the browser; the server shows neither state.
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);

  if (!mounted) {
    return (
      <PageFrame season={season} title="Kázání">
        <div style={{ minHeight: "60vh" }} />
      </PageFrame>
    );
  }

  if (!editing && !FIELDS.some((f) => artifacts[f.key].trim())) {
    return (
      <PageFrame season={season} title="Kázání">
        <Row>
          <h2 className={s.statement}>Tvoje kázání se teprve rodí</h2>
          <p>
            Projdi průvodcem a vyplň klíčová pole — centrální myšlenku, osnovu, úvod a závěr. Vše se zobrazí zde.
          </p>
          <Link href="/pruvodce/text" className={s.btn}>
            Začít přípravu
          </Link>
        </Row>
      </PageFrame>
    );
  }

  return (
    <PageFrame
      season={season}
      title={bibleRef || "Kázání"}
      lead="Vše, co máš připravené — na jednom místě. Klikni na libovolné pole pro úpravu."
    >
      {FIELDS.map(({ key, label, prompt }) => {
        const value = artifacts[key];
        const open = editing?.key === key;
        if (!open && !value.trim() && !prompt) return null;
        const main = key === "sermonThesis" ? s.main : "";
        return (
          <Row key={key} name={label}>
            {open ? (
              <GrowTextarea
                autoFocus
                aria-label={label}
                className={`${s.edit} ${main}`}
                placeholder={prompt}
                value={value}
                onChange={(e) => updateField(key, e.target.value)}
                onBlur={() => setEditing((now) => (now?.key === key ? null : now))}
                onKeyDown={(e) => {
                  if (e.key !== "Escape") return;
                  updateField(key, editing.before);
                  setEditing(null);
                }}
              />
            ) : (
              <button
                type="button"
                className={`${s.field} ${main} ${value.trim() ? "" : s.empty}`}
                onClick={() => setEditing({ key, before: value })}
              >
                {value.trim() ? value : prompt}
              </button>
            )}
          </Row>
        );
      })}

      {BACKGROUND.map(({ label, items }) => {
        const filled = items.filter(([key]) => artifacts[key].trim());
        if (filled.length === 0) return null;
        return (
          <Row key={label} name={label}>
            {filled.map(([key, name]) => (
              <p key={key} className={s.minor}>
                <b>{name}:</b> {artifacts[key]}
              </p>
            ))}
          </Row>
        );
      })}

      <Row>
        <div className={s.actions}>
          <Link href="/pruvodce/prednes" className={s.btn}>
            Pokračovat k přednesu
          </Link>
          <Link href="/pruvodce/text" className={s.quiet}>
            Zpět k přípravě
          </Link>
        </div>
      </Row>
    </PageFrame>
  );
}
