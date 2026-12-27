"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { DESK_KEY, deskText, syncDesk, withTail, type DeskBlock } from "@/lib/desk";
import { useLocalStorage } from "./useLocalStorage";

const EMPTY: DeskBlock[] = [];

/** The desk, always in line with the sermon text it is another view of. */
export function useDesk(sermonText: string, onSermonChange: (text: string) => void) {
  const [stored, setStored] = useLocalStorage<DeskBlock[]>(DESK_KEY, EMPTY);
  const blocks = useMemo(
    () => withTail(syncDesk(Array.isArray(stored) ? stored : EMPTY, sermonText)),
    [stored, sermonText]
  );

  // An answer from the companion may arrive after the desk has changed.
  const latest = useRef(blocks);
  useEffect(() => {
    latest.current = blocks;
  }, [blocks]);

  const update = useCallback(
    (change: (blocks: DeskBlock[]) => DeskBlock[]) => {
      const before = latest.current;
      const next = withTail(change(before));
      latest.current = next;
      setStored(next);
      const text = deskText(next);
      if (text !== deskText(before)) onSermonChange(text);
    },
    [setStored, onSermonChange]
  );

  return { blocks, update, latest };
}
