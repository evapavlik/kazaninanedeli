"use client";

import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSermonArtifacts } from "@/hooks/useSermonArtifacts";

/** What earlier steps have already produced, folded above the step that builds on it. */
export default function PreviousStepOutputs({ subStepSlug }: { subStepSlug: string }) {
  const { getStepContext } = useSermonArtifacts();
  const [fcf] = useLocalStorage<{ need?: string; intersection?: string } | null>("kazani-fcf-aktualizace", null);

  const items = [...getStepContext(subStepSlug).items];
  if (subStepSlug === "stavba") {
    if (fcf?.need?.trim()) items.push({ label: "Lidská potřeba", value: fcf.need });
    if (fcf?.intersection?.trim()) items.push({ label: "Průsečík s posluchači", value: fcf.intersection });
  }
  if (items.length === 0) return null;

  return (
    <details>
      <summary>Co už máš z předchozích kroků</summary>
      {items.map((item) => (
        <p key={item.label} style={{ whiteSpace: "pre-line" }}>
          <b>{item.label}: </b>
          {item.value}
        </p>
      ))}
    </details>
  );
}
