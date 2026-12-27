"use client";

import Link from "next/link";
import { useEffect } from "react";
import PageFrame, { Row } from "@/components/page/PageFrame";
import s from "@/components/page/page.module.css";
import { getCurrentSeason } from "@/data/liturgical-calendar";

/**
 * Route-level error boundary. Keeps a crash in one client panel from turning
 * the whole page white, and reassures the preacher that their work is safe —
 * everything is kept in the browser, nothing was lost.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageFrame season={{ id: getCurrentSeason(new Date()).id }} title="Stránku se nepodařilo načíst">
      <Row>
        <p>Tvoje práce je v bezpečí, zůstává uložená v tvém prohlížeči. Většinou stačí zkusit to znovu.</p>
        <div className={s.actions} style={{ marginTop: 22 }}>
          <button type="button" className={s.btn} onClick={reset}>
            Zkusit znovu
          </button>
          <Link href="/" className={s.quiet}>
            Zpět na úvod
          </Link>
        </div>
      </Row>
    </PageFrame>
  );
}
