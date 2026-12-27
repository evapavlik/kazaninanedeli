"use client";

import type { SermonArtifacts } from "@/hooks/useSermonArtifacts";
import { ArtifactInput } from "./UnifiedFlow";
import s from "./guide.module.css";

/**
 * The three fields that carry a sermon on their own, in the order the
 * preparation moves: what the text says, what I will say, the words I will say
 * it in. They live in different phases, which is why this path gathers them.
 */
export const SPINE: {
  field: keyof SermonArtifacts;
  title: string;
  why: string;
  placeholder: string;
  rows: number;
}[] = [
  {
    field: "centralIdea",
    title: "Centrální myšlenka textu",
    why: "Co text říká, jednou větou. Jádro výkladu.",
    placeholder: "Např. Bůh oživuje i to, co vypadá mrtvé a beznadějné.",
    rows: 2,
  },
  {
    field: "sermonThesis",
    title: "Teze kázání",
    why: "Co řekneš svým posluchačům tuto neděli, v této situaci.",
    placeholder: "Např. I když se cítíme mrtví, Bůh nás volá k novému životu.",
    rows: 2,
  },
  {
    field: "sermonText",
    title: "Text kázání",
    why: "Piš tak, jak mluvíš. 12–15 minut je asi 1 500–2 000 slov.",
    placeholder: "Úvod:\n…\n\n1. bod:\n…\n\nZávěr:\n…",
    rows: 10,
  },
];

interface MinimalPathProps {
  artifacts: SermonArtifacts;
  onArtifactChange: (field: keyof SermonArtifacts, value: string) => void;
}

/**
 * „Minimální cesta" — not a shortcut around Pokorný but his core move:
 * understanding, kerygma, formulation. It writes the same fields as the full
 * path, so nothing is lost by switching either way.
 */
export default function MinimalPath({ artifacts, onArtifactChange }: MinimalPathProps) {
  return (
    <>
      <h2>Od textu ke kázání ve třech krocích</h2>
      <ol className={s.flow}>
        {SPINE.map((f) => (
          <li key={f.field}>
            <ArtifactInput
              label={f.title}
              hint={f.why}
              value={artifacts[f.field] ?? ""}
              placeholder={f.placeholder}
              rows={f.rows}
              onChange={(value) => onArtifactChange(f.field, value)}
            />
          </li>
        ))}
      </ol>
    </>
  );
}
