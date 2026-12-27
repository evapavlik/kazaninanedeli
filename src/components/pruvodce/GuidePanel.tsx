"use client";

import Link from "next/link";
import { phases } from "@/data/phases";
import type { SermonArtifacts } from "@/hooks/useSermonArtifacts";
import type { Phase, SubStep } from "@/types";
import MinimalPath, { SPINE } from "./MinimalPath";
import PreviousStepOutputs from "./PreviousStepOutputs";
import UnifiedFlow, { useStepProgress, type FlowToolHelper } from "./UnifiedFlow";
import s from "./guide.module.css";

/** Said on the closed line when the step leans on something not written yet. */
const LEANS_ON: Record<string, { field: keyof SermonArtifacts; hint: string }> = {
  aktualizace: { field: "centralIdea", hint: "Začni centrální myšlenkou textu." },
  stavba: { field: "listenerSituation", hint: "Nejdřív propoj text s posluchači." },
  prednes: { field: "outlinePoints", hint: "Nejdřív dokonči osnovu kázání." },
};

interface GuidePanelProps {
  phase: Phase;
  activeSubStep: number;
  onSubStepSelect: (index: number) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  minimal: boolean;
  onMinimalChange: (minimal: boolean) => void;
  toolHelpers: FlowToolHelper[];
  artifacts: SermonArtifacts;
  onArtifactChange: (field: keyof SermonArtifacts, value: string) => void;
  onOpenTool: (key: string) => void;
}

/**
 * The guide folded into one line above the text. It says where you are and
 * gets out of the way; the step itself is one click down.
 */
export default function GuidePanel({
  phase,
  activeSubStep,
  onSubStepSelect,
  open,
  onOpenChange,
  minimal,
  onMinimalChange,
  toolHelpers,
  artifacts,
  onArtifactChange,
  onOpenTool,
}: GuidePanelProps) {
  const sub = phase.subSteps[activeSubStep];
  const next = phase.subSteps[activeSubStep + 1];
  const nextPhase = phases.find((p) => p.number === phase.number + 1);
  const count = phase.subSteps.length;
  const { done, total } = useStepProgress(sub, artifacts);
  const lean = LEANS_ON[sub.slug];
  const hint = !minimal && lean && !artifacts[lean.field]?.trim() ? lean.hint : null;

  return (
    <section className={s.guide} aria-label="Průvodce přípravou" data-guide-chrome>
      <div className={s.wrap}>
        <button type="button" className={s.gline} aria-expanded={open} onClick={() => onOpenChange(!open)}>
          <b>{minimal ? "Minimální cesta" : (sub.shortTitle ?? sub.title)}</b>
          <span className={s.where}>
            {minimal ? (
              `${SPINE.filter((f) => artifacts[f.field]?.trim()).length} ze 3 hotovo`
            ) : (
              <>
                {count > 1 && <span className={s.long}>{`krok ${activeSubStep + 1} ze ${count}, `}</span>}
                {`${done} z ${total} hotovo`}
              </>
            )}
          </span>
          {hint && <span className={s.gtip}>{hint}</span>}
          <span className={s.gopen}>{open ? "Zavřít průvodce" : "Otevřít průvodce"}</span>
          <svg width="14" height="9" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m1 1 6 6 6-6" />
          </svg>
        </button>

        {open && (
          <div className={s.gbody}>
            <div className={s.gside}>
              {!minimal && count > 1 && (
                <ol>
                  {phase.subSteps.map((x, i) => (
                    <StepButton
                      key={x.slug}
                      sub={x}
                      artifacts={artifacts}
                      active={i === activeSubStep}
                      onClick={() => onSubStepSelect(i)}
                    />
                  ))}
                </ol>
              )}
              <p>
                {minimal
                  ? "Tři odpovědi, které kázání unesou samy, když není čas na víc."
                  : "Když není čas na celou cestu:"}
              </p>
              <button type="button" className={s.quiet} onClick={() => onMinimalChange(!minimal)}>
                {minimal ? "Zpět na celou cestu" : "Minimální cesta"}
              </button>
            </div>

            <div className={s.gmain}>
              {minimal ? (
                <MinimalPath artifacts={artifacts} onArtifactChange={onArtifactChange} />
              ) : (
                <>
                  <h2>{sub.title}</h2>
                  <p className={s.lead}>{sub.description}</p>
                  <details>
                    <summary>Teoretické pozadí: {sub.theory.concept}</summary>
                    <p>{sub.theory.explanation}</p>
                    <p>{sub.theory.source}</p>
                    <p>Tip: {sub.tip}</p>
                  </details>
                  <PreviousStepOutputs subStepSlug={sub.slug} />
                  <UnifiedFlow
                    key={sub.slug}
                    sub={sub}
                    toolHelpers={toolHelpers}
                    artifacts={artifacts}
                    onArtifactChange={onArtifactChange}
                    onOpenTool={onOpenTool}
                  />
                  <div className={s.next}>
                    {next ? (
                      <button type="button" className={s.btn} onClick={() => onSubStepSelect(activeSubStep + 1)}>
                        Další krok: {next.shortTitle ?? next.title}
                      </button>
                    ) : nextPhase ? (
                      <Link className={s.btn} href={`/pruvodce/${nextPhase.slug}`}>
                        Pokračovat: {nextPhase.title}
                      </Link>
                    ) : (
                      <Link className={s.btn} href="/">
                        Hotovo, zpět na úvod
                      </Link>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function StepButton({
  sub,
  artifacts,
  active,
  onClick,
}: {
  sub: SubStep;
  artifacts: SermonArtifacts;
  active: boolean;
  onClick: () => void;
}) {
  const { done, total } = useStepProgress(sub, artifacts);
  return (
    <li>
      <button type="button" aria-current={active ? "step" : undefined} onClick={onClick}>
        {sub.shortTitle ?? sub.title}
        {done === total && <span aria-label="hotovo">✓</span>}
      </button>
    </li>
  );
}
