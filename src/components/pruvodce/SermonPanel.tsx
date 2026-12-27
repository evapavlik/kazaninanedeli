"use client";

import type { SermonArtifacts } from "@/hooks/useSermonArtifacts";
import s from "./guide.module.css";

const FIELDS: [keyof SermonArtifacts, string][] = [
  ["sermonText", "Text kázání"],
  ["sermonThesis", "Teze kázání"],
  ["outlinePoints", "Osnova"],
  ["intro", "Úvod"],
  ["conclusion", "Závěr"],
  ["listenerSituation", "Situace posluchačů"],
  ["textListenerBridge", "Most mezi textem a životem"],
  ["illustrations", "Ilustrace"],
  ["takeaway", "Co si odnést"],
  ["centralIdea", "Centrální myšlenka textu"],
  ["author", "Autor a adresát"],
  ["historicalContext", "Historické pozadí"],
  ["liturgicalConnection", "Liturgický kontext"],
  ["overallImpression", "Celkový dojem z textu"],
];

/** „Moje kázání": everything the guide's questions have gathered so far, the sermon's own parts first. */
export default function SermonPanel({ artifacts, onOpenGuide }: { artifacts: SermonArtifacts; onOpenGuide: () => void }) {
  const filled = FIELDS.filter(([key]) => artifacts[key]?.trim());
  if (filled.length === 0) {
    return (
      <>
        <p>Tady uvidíš všechno, co si v průvodci zapíšeš. Začni třeba celkovým dojmem z textu.</p>
        <button type="button" className={s.btn} style={{ marginTop: 20 }} onClick={onOpenGuide}>
          Otevřít průvodce
        </button>
      </>
    );
  }
  return (
    <ul className={s.sum}>
      {filled.map(([key, label]) => (
        <li key={key}>
          <b>{label}</b>
          <span>{artifacts[key]}</span>
        </li>
      ))}
    </ul>
  );
}
