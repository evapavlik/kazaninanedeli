"use client";

import { useState } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { SermonArtifacts } from "@/hooks/useSermonArtifacts";
import type { FlowItem, SubStep } from "@/types";
import s from "./guide.module.css";

export interface FlowToolHelper {
  itemIndex: number;
  label: string;
  /** Opens beneath the item… */
  component?: React.ReactNode;
  /** …or on the main surface, above the text. */
  openToolKey?: string;
}

const isDone = (item: FlowItem, i: number, checked: boolean[], artifacts: SermonArtifacts) =>
  item.type === "artifact" ? Boolean(artifacts[item.field as keyof SermonArtifacts]?.trim()) : Boolean(checked[i]);

/** How much of a step is done: ticked boxes plus answers that have something in them. */
export function useStepProgress(sub: SubStep, artifacts: SermonArtifacts) {
  const [checked] = useLocalStorage<boolean[]>(`kazani-flow-${sub.slug}`, []);
  return { done: sub.flow.filter((item, i) => isDone(item, i, checked, artifacts)).length, total: sub.flow.length };
}

interface UnifiedFlowProps {
  sub: SubStep;
  toolHelpers: FlowToolHelper[];
  artifacts: SermonArtifacts;
  onArtifactChange: (field: keyof SermonArtifacts, value: string) => void;
  onOpenTool: (key: string) => void;
}

/** The step itself: things to do and questions to answer, in one list. */
export default function UnifiedFlow({ sub, toolHelpers, artifacts, onArtifactChange, onOpenTool }: UnifiedFlowProps) {
  const [checked, setChecked] = useLocalStorage<boolean[]>(`kazani-flow-${sub.slug}`, []);
  const [openHelper, setOpenHelper] = useState<string | null>(null);

  return (
    <ol className={s.flow}>
      {sub.flow.map((item, i) => {
        const helpers = toolHelpers.filter((h) => h.itemIndex === i);
        const context =
          item.type === "artifact" && item.contextField
            ? artifacts[item.contextField as keyof SermonArtifacts]?.trim()
            : "";
        return (
          <li key={i}>
            {item.type === "artifact" ? (
              <ArtifactInput
                label={item.text}
                hint={context ? `${item.contextLabel}: ${context}` : undefined}
                value={artifacts[item.field as keyof SermonArtifacts] ?? ""}
                placeholder={item.placeholder}
                rows={item.rows}
                onChange={(value) => onArtifactChange(item.field as keyof SermonArtifacts, value)}
              />
            ) : (
              <label className={`${s.check} ${checked[i] ? s.done : ""}`}>
                <input
                  type="checkbox"
                  checked={Boolean(checked[i])}
                  onChange={(e) =>
                    setChecked((prev) => sub.flow.map((_, j) => (j === i ? e.target.checked : Boolean(prev[j]))))
                  }
                />
                <span>{item.text}</span>
              </label>
            )}
            {helpers.length > 0 && (
              <div className={s.helpers}>
                {helpers.map((h) => (
                  <button
                    key={h.label}
                    type="button"
                    className={s.quiet}
                    aria-expanded={h.openToolKey ? undefined : openHelper === h.label}
                    onClick={() =>
                      h.openToolKey ? onOpenTool(h.openToolKey) : setOpenHelper(openHelper === h.label ? null : h.label)
                    }
                  >
                    {h.label}
                  </button>
                ))}
                {helpers.map((h) => h.component && openHelper === h.label && <div key={h.label}>{h.component}</div>)}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** One answer, saved as it is written. Shared with the minimal path. */
export function ArtifactInput({
  label,
  hint,
  value,
  placeholder,
  rows = 2,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  placeholder?: string;
  rows?: number;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span className={s.q}>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <textarea
        className={s.input}
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
