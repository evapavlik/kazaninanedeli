import { unstable_cache } from "next/cache";
import { getCurrentSeason } from "@/data/liturgical-calendar";
import { addDays, getEasterDate } from "@/lib/easter";
import { fetchLectionaryText } from "@/lib/lectionary-text";
import { getNextSundayEntry, getPreparationSunday } from "@/lib/lectionary-utils";
import type { LectionaryReading } from "@/data/lectionary";
import type { ReadingKey, SundayMeta } from "@/lib/sunday-storage";

/** What the home page shows about the Sunday being prepared for. */
export interface HomeSunday {
  meta: SundayMeta;
  /** "3. ledna" */
  date: string;
  readingKey: ReadingKey;
  readingLabel: string;
  reference: string;
  /** Whole reading in ČEP; null when the Bible API did not answer. */
  text: string | null;
}

const MONTHS = ["ledna", "února", "března", "dubna", "května", "června", "července", "srpna", "září", "října", "listopadu", "prosince"];

/** Today in Prague as a local date — the server itself runs in UTC. */
function pragueToday(): Date {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Prague" })
    .format(new Date())
    .split("-")
    .map(Number);
  return new Date(y, m - 1, d);
}

/**
 * The reading rarely changes, so it is kept for a day. A failed fetch throws
 * inside the cache on purpose: only a real text may be remembered.
 */
const cachedText = unstable_cache(
  async (reading: LectionaryReading) => {
    const text = await fetchLectionaryText(reading);
    if (!text) throw new Error("reading unavailable");
    return text;
  },
  ["home-reading"],
  { revalidate: 86400 }
);

/** The Sunday the calendar says we are preparing for. */
export function getPreparedSunday(): SundayMeta | null {
  const today = pragueToday();
  const entry = getNextSundayEntry(today);
  if (!entry) return null;
  const sunday = getPreparationSunday(today);
  const id = [sunday.getFullYear(), sunday.getMonth() + 1, sunday.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
  return { id, sundayId: entry.sundayId, name: entry.sundayName };
}

export async function getHomeSunday(): Promise<HomeSunday | null> {
  const today = pragueToday();
  const entry = getNextSundayEntry(today);
  const meta = getPreparedSunday();
  if (!entry || !meta) return null;

  const key = (["gospel", "first", "second"] as const).find((k) => entry.readings[k]);
  const reading = key && entry.readings[key];
  if (!key || !reading) return null;

  const [, month, day] = meta.id.split("-").map(Number);
  return {
    meta,
    date: `${day}. ${MONTHS[month - 1]}`,
    readingKey: key,
    readingLabel: reading.label,
    reference: reading.reference,
    text: await cachedText(reading).catch(() => null),
  };
}

const SEASON_SENTENCE: Record<string, string> = {
  advent: "Teď je advent.",
  christmas: "Teď jsou Vánoce.",
  epiphany: "Teď je období po Zjevení.",
  lent: "Teď je postní doba.",
  "holy-week": "Teď je Svatý týden.",
  easter: "Teď jsou Velikonoce.",
  pentecost: "Teď jsou Letnice.",
  ordinary: "Teď je mezidobí.",
};

/** The season whose colour the home page wears today. */
export function getHomeSeason(): { id: string; sentence: string } {
  const today = pragueToday();
  // getCurrentSeason counts Pentecost Sunday into Easter; on the page the
  // feast (Sunday and Monday) gets its own red.
  const pentecost = addDays(getEasterDate(today.getFullYear()), 49);
  const isPentecost = [pentecost, addDays(pentecost, 1)].some((d) => d.toDateString() === today.toDateString());
  const id = isPentecost ? "pentecost" : getCurrentSeason(today).id;
  return { id, sentence: SEASON_SENTENCE[id] ?? "" };
}
