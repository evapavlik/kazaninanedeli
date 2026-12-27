import { connection } from "next/server";
import GuideShell from "@/components/pruvodce/GuideShell";
import { getHomeSeason, getPreparedSunday } from "@/lib/home-sunday";

/**
 * Shared by the four phases, so the band above stays mounted while the reader
 * moves between them and the sun can travel from one phase to the next.
 */
export default async function PhaseLayout({ children }: { children: React.ReactNode }) {
  // Season and Sunday follow today's date.
  await connection();
  return (
    <GuideShell season={getHomeSeason()} calendarSunday={getPreparedSunday()}>
      {children}
    </GuideShell>
  );
}
