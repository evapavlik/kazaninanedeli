"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import BibleBookContext from "@/components/tools/BibleBookContext";
import FCFHelper from "@/components/tools/FCFHelper";
import LiturgicalCalendar from "@/components/tools/LiturgicalCalendar";
import NarrativeTypeIdentifier from "@/components/tools/NarrativeTypeIdentifier";
import OutlineBuilder from "@/components/tools/OutlineBuilder";
import RoleIdentifier from "@/components/tools/RoleIdentifier";
import { checklistToolMap } from "@/data/checklist-tool-map";
import { useBubbles } from "@/hooks/useBubbles";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSermonArtifacts } from "@/hooks/useSermonArtifacts";
import type { Phase } from "@/types";
import BibleTextPanel from "./BibleTextPanel";
import GuidePanel from "./GuidePanel";
import Notebook from "./Notebook";
import ReadingToolbar, { READING_TOOLS } from "./ReadingToolbar";
import SermonPanel from "./SermonPanel";
import SideSheet from "./SideSheet";
import { ReturningBanner, SundayArchive } from "./SundayLifecycle";
import ToolPanel from "./ToolPanel";
import type { FlowToolHelper } from "./UnifiedFlow";
import s from "./guide.module.css";

function resolveToolComponent(key: string, slug: string): React.ReactNode {
  switch (key) {
    case "NarrativeTypeIdentifier":
      return <NarrativeTypeIdentifier slug={slug} />;
    case "BibleBookContext":
      return <BibleBookContext slug={slug} />;
    case "LiturgicalCalendar":
      return <LiturgicalCalendar />;
    case "RoleIdentifier":
      return <RoleIdentifier slug={slug} />;
    case "FCFHelper":
      return <FCFHelper slug={slug} />;
    case "OutlineBuilder":
      return <OutlineBuilder slug={slug} />;
    default:
      return null;
  }
}

/** One phase of the preparation: the guide's line, the text, and what waits at the edges. */
export default function StepContentPanel({ phase }: { phase: Phase }) {
  // The first phase has no text on screen; its questions are the content.
  const reading = phase.number > 1;
  const [activeSubStep, setActiveSubStep] = useState(0);
  const [guideOpen, setGuideOpen] = useState(!reading);
  const [minimal, setMinimal] = useLocalStorage<boolean>("kazani-minimal-path", false);
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [focus, setFocus] = useState(false);
  const [sheet, setSheet] = useState<"sermon" | "tools" | null>(null);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const guideRef = useRef<HTMLDivElement>(null);
  const toolRef = useRef<HTMLDivElement>(null);

  const { artifacts, updateField } = useSermonArtifacts();
  const { bubbles, usedIds, restore, consume } = useBubbles();
  const [savedRef] = useLocalStorage<string>("kazani-bible-ref", "");
  const slug = phase.subSteps[activeSubStep].slug;

  const toolHelpers: FlowToolHelper[] = useMemo(
    () =>
      (checklistToolMap[slug] ?? []).map((m) => ({
        itemIndex: m.itemIndex,
        label: m.label,
        openToolKey: m.openToolKey,
        component: m.openToolKey ? undefined : resolveToolComponent(m.componentKey ?? "", slug),
      })),
    [slug]
  );

  /** Open a tool above the text; the same one again closes it. */
  const openTool = (key: string) => {
    setSheet(null);
    setActiveTool((prev) => (prev === key ? null : key));
  };
  // Over the text, BibleTextPanel does this itself: it knows how tall its bar is.
  useEffect(() => {
    if (activeTool) toolRef.current?.scrollIntoView({ block: "start" });
  }, [activeTool]);
  const closeTool = useCallback(() => setActiveTool(null), []);

  const selectSubStep = (index: number) => {
    setActiveSubStep(index);
    // A tool belongs to the step that opened it.
    setActiveTool(null);
    guideRef.current?.scrollIntoView({ block: "start" });
  };

  // „Soustředění" hides everything marked data-guide-chrome, also in the layout above.
  useEffect(() => {
    if (!focus) return;
    const root = document.documentElement;
    root.setAttribute("data-focus", "true");
    window.scrollTo({ top: 0, behavior: "instant" });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFocus(false);
    document.addEventListener("keydown", onKey);
    return () => {
      root.removeAttribute("data-focus");
      document.removeEventListener("keydown", onKey);
    };
  }, [focus]);

  const closeSheet = useCallback(() => setSheet(null), []);
  const closeNotebook = useCallback(() => setNotebookOpen(false), []);
  const openGuide = () => {
    setSheet(null);
    setGuideOpen(true);
    guideRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <>
      {/* Next scrolls up only when the first element of a new page is out of sight. Ours starts
          below the band, so coming from the middle of the home page it stayed there. */}
      <div className={s.top} aria-hidden="true" />
      <ReturningBanner />

      <div ref={guideRef}>
        <GuidePanel
          phase={phase}
          activeSubStep={activeSubStep}
          onSubStepSelect={selectSubStep}
          open={guideOpen}
          onOpenChange={setGuideOpen}
          minimal={minimal}
          onMinimalChange={setMinimal}
          toolHelpers={toolHelpers}
          artifacts={artifacts}
          onArtifactChange={updateField}
          onOpenTool={openTool}
        />
      </div>

      {reading && <BibleTextPanel step={slug} tool={activeTool} onCloseTool={closeTool} />}
      <div className={`${s.wrap} ${reading ? s.after : s.reading}`}>
        {!reading && activeTool && (
          <div ref={toolRef}>
            <ToolPanel toolKey={activeTool} reference={savedRef} onClose={closeTool} />
          </div>
        )}
        <SundayArchive />
      </div>

      <ReadingToolbar
        reading={reading}
        activeTool={activeTool}
        noteCount={bubbles.filter((b) => !usedIds.has(b.id)).length}
        onOpenTool={openTool}
        onOpenTools={() => setSheet("tools")}
        onOpenNotebook={() => setNotebookOpen(true)}
        onOpenSermon={() => setSheet("sermon")}
        onFocus={() => setFocus(true)}
      />
      {focus && (
        <button type="button" className={s.unfocus} onClick={() => setFocus(false)}>
          Ukončit soustředění
        </button>
      )}

      {sheet === "sermon" && (
        <SideSheet title="Moje kázání" onClose={closeSheet}>
          <SermonPanel artifacts={artifacts} onOpenGuide={openGuide} />
        </SideSheet>
      )}
      {sheet === "tools" && (
        <SideSheet title="Nástroje" onClose={closeSheet}>
          <ul className={s.sum}>
            {READING_TOOLS.map((t) => (
              <li key={t.key}>
                <button type="button" onClick={() => openTool(t.key)}>
                  {t.label}
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => setSheet("sermon")}>
                Moje kázání
              </button>
            </li>
          </ul>
        </SideSheet>
      )}

      <Notebook
        open={notebookOpen}
        onClose={closeNotebook}
        artifacts={artifacts}
        onSermonChange={(text) => updateField("sermonText", text)}
        bubbles={bubbles}
        usedIds={usedIds}
        onRestore={restore}
        onConsume={consume}
      />
    </>
  );
}
