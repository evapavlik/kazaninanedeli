/**
 * Scrape CČSH lectionary from cyklus.ccsh.cz
 *
 * Usage:
 *   node scripts/scrape-lectionary.mjs > scripts/lectionary-raw.json
 *   node scripts/generate-lectionary-ts.mjs > src/data/lectionary.ts
 *
 * Pages are kept in a folder (--pages <dir>, default .lectionary-pages) and a
 * page already there is not downloaded again, so an interrupted run continues
 * where it stopped. The server stops answering after a couple of hundred quick
 * requests; hence the pause between them (a full run takes about 25 minutes).
 *
 * Anything the script cannot read is reported on stderr, never guessed. After
 * a run, review `git diff src/data/lectionary.ts` before committing it.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

const BASE_URL = "https://cyklus.ccsh.cz";
const PAUSE_MS = 4000;

const pagesArg = process.argv.indexOf("--pages");
const PAGES_DIR = pagesArg > 0 ? process.argv[pagesArg + 1] : ".lectionary-pages";

/** Book names as the source writes them → getbible.net number (first volume). */
const BOOKS = {
  "Genesis": 1, "Exodus": 2, "Leviticus": 3, "Numeri": 4, "Deuteronomium": 5,
  "Jozue": 6, "Soudců": 7, "Rút": 8, "Samuelova": 9, "Královská": 11,
  "Paralipomenon": 13, "Ezdráš": 15, "Nehemjáš": 16, "Ester": 17,
  "Jób": 18, "Job": 18, "Žalm": 19, "Přísloví": 20, "Kazatel": 21, "Píseň písní": 22,
  "Izajáš": 23, "Jeremjáš": 24, "Pláč": 25, "Ezechiel": 26, "Daniel": 27,
  "Ozeáš": 28, "Jóel": 29, "Joel": 29, "Ámos": 30, "Amos": 30, "Abdijáš": 31,
  "Jonáš": 32, "Micheáš": 33, "Nahum": 34, "Abakuk": 35, "Sofonjáš": 36,
  "Ageus": 37, "Zacharjáš": 38, "Malachiáš": 39,
  "Matouš": 40, "Marek": 41, "Lukáš": 42, "Jan": 43,
  "Skutky": 44, "Skutky apoštolské": 44, "Římanům": 45, "Korintským": 46, "Galatským": 48,
  "Efezským": 49, "Filipským": 50, "Koloským": 51, "Tesalonickým": 52,
  "Timoteovi": 54, "Titovi": 56, "Filemonovi": 57, "Židům": 58,
  "Jakubův": 59, "Jakub": 59, "Petrův": 60, "Janův": 62, "Judův": 65, "Zjevení": 66,
};

/** Books outside the app's Bible: such a reading stays empty on purpose. */
const DEUTEROCANONICAL = ["Moudrost", "Sírachovec", "Báruk"];

/** The app's abbreviations by book number (see BOOK_NUMBER_TO_ABBREV in getbible.ts). */
const ABBREVS = (
  "Gn Ex Lv Nu Dt Joz Sd Rt 1S 2S 1Král 2Král 1Pa 2Pa Ezd Neh Est Jb Ž Př Kaz Pís " +
  "Iz Jr Pl Ez Dan Oz Jl Am Abd Jon Mi Na Abk Sf Ag Za Mal " +
  "Mt Mk Lk J Sk Ř 1K 2K Ga Ef Fp Ko 1Te 2Te 1Tm 2Tm Tt Fm Žd Jk 1Pt 2Pt 1J 2J 3J Ju Zj"
).split(" ");

/** Misprints and unusual forms in the source, by page and reading. */
const SOURCE_FIXES = {
  "a82/second": "2. Korintským 9, 6-15", // source: "9, 615"
  "c53/psalm": "Žalm 17, 8.2", // source: "17, 8-2"
  "c61/second": "Filemonovi 1, 1-21", // source: "Filemonovi 1-21"
};

/**
 * Where the source offers variants the app uses the last one; these are the
 * exceptions, as an index into the variants.
 */
const VARIANTS = { "a41/first": 2, "b41/first": 2, "c41/first": 2, "c5/first": 0 };

/**
 * "2. Korintským 4, 13 - 5, 1" → { reference: "2K 4,13-5,1", bookNumber: 47, … }
 * The number before the name is what tells 2 Corinthians from 1 Corinthians,
 * and 1 John from the Gospel. Verses in brackets are optional and left out.
 */
function parseReference(raw) {
  const text = raw.replace(/\s*\([^)]*\)/g, "").trim().replace(/\.$/, "");
  const m = text.match(/^(?:([123])\.? ?)?([^\d,:]+?),? ?(\d+) ?(?:[,:] ?| )(\d.*)$/);
  if (!m) return null;
  const first = BOOKS[m[2].trim()];
  if (!first) return null;

  const bookNumber = first + (m[1] ? Number(m[1]) - 1 : 0);
  const chapter = Number(m[3]);
  const verses = m[4].replace(/\s+/g, "").replace(/[–—]/g, "-");
  const own = verseEnvelope(chapter, verses);
  if (!own) return null;
  return {
    reference: `${ABBREVS[bookNumber - 1]} ${chapter},${verses.replace(/;/g, "; ")}`,
    bookNumber,
    chapter,
    ...own,
  };
}

/**
 * First and last verse read from the first chapter. verseEnd is null for a
 * single verse, "chapter-end" when the reading runs into the next chapter.
 * Null when the expression is not understood ("9,615" is caught by its size).
 */
function verseEnvelope(chapter, verses) {
  let verseStart = null;
  let verseEnd = null;
  for (const piece of verses.split(/[.;]/)) {
    const into = piece.match(/^(?:(\d+)[a-d]?-)?(\d+),(\d+[a-d]?(?:-\d+[a-d]?)?)$/);
    if (into) {
      if (Number(into[2]) <= chapter) return null;
      if (into[1]) {
        verseStart ??= Number(into[1]);
        verseEnd = "chapter-end";
      }
      break;
    }
    const m = piece.match(/^(\d+)[a-d]?(?:-(\d+)[a-d]?)?$/);
    if (!m) return null;
    const start = Number(m[1]);
    const end = Number(m[2] ?? m[1]);
    if (end < start || end > 176) return null;
    // A psalm verse can be quoted out of order: "50, 5.2"
    verseStart = Math.min(verseStart ?? start, start);
    verseEnd = Math.max(verseEnd ?? end, end);
  }
  if (verseStart === null) return null;
  return { verseStart, verseEnd: verseEnd === verseStart ? null : verseEnd };
}

/** Last verse of a chapter in ČEP. */
async function lastVerse(bookNumber, chapter) {
  const res = await fetch(`https://api.getbible.net/v2/cep/${bookNumber}/${chapter}.json`);
  if (!res.ok) throw new Error(`getbible ${bookNumber}/${chapter}: ${res.status}`);
  return Math.max(...Object.values((await res.json()).verses).map((v) => v.verse));
}

/**
 * Days whose name would put them in a wrong season (the Easter Vigil contains
 * "vigil", the birth of John the Baptist "narození"), by number in the cycle.
 */
const SEASON_BY_NUMBER = { 31: "holy-week", 33: "easter", 41: "pentecost", 75: "ordinary" };

// Assign season ID based on Sunday name and position
function assignSeasonId(sundayName, sundayId) {
  const name = sundayName.toLowerCase();
  const byNumber = SEASON_BY_NUMBER[sundayId.slice(1)];
  if (byNumber) return byNumber;
  if (name.includes("adventní") || name.includes("advent")) return "advent";
  if (name.includes("vánoční") || name.includes("vánocích") || name.includes("narození") || name.includes("štědrý") || name.includes("vigil")) return "christmas";
  if (name.includes("nový rok") || name.includes("jména ježíš") || name.includes("obřezání")) return "christmas";
  if (name.includes("zjevení") || name.includes("epifani") || name.includes("po zjevení") || name.includes("křtu páně") || name.includes("hromnice")) return "epiphany";
  if (name.includes("v mezidobí") && name.includes("po zjevení")) return "epiphany";
  if (name.includes("proměnění páně")) return "epiphany";
  if (name.includes("popeleční")) return "lent";
  if (name.includes("postní")) return "lent";
  if (name.includes("květn") || name.includes("palmarum")) return "holy-week";
  if (name.includes("zelený") || name.includes("velký pátek") || name.includes("vigili") && name.includes("velikono")) return "holy-week";
  if (name.includes("velikonoc") || name.includes("po velikonoc") || name.includes("hod boží veliko")) return "easter";
  if (name.includes("nanebevstoupení")) return "easter";
  if (name.includes("svatodušní") || name.includes("letnic") || name.includes("svatého ducha") && name.includes("1.")) return "pentecost";
  if (name.includes("po svatém duchu") || name.includes("v mezidobí")) return "ordinary";
  if (name.includes("krista krále")) return "ordinary";
  if (name.includes("trojice")) return "ordinary";
  // CČSH-specific feasts
  if (name.includes("památka") || name.includes("díkůvzdání") || name.includes("den svobody") || name.includes("dušičky")) return "ordinary";
  return "ordinary";
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Page HTML from the folder, or from the server when it is not there yet. */
async function fetchPage(url, { keep = false } = {}) {
  const file = join(PAGES_DIR, url.replace(`${BASE_URL}/`, "").replace(/\//g, "_"));
  if (keep && existsSync(file)) return readFileSync(file, "utf-8");
  // A missing page would silently drop a Sunday, so a failure ends the run.
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const html = await res.text();
  if (keep) writeFileSync(file, html);
  await sleep(PAUSE_MS);
  return html;
}

// Extract all article URLs from an index page
function extractArticleUrls(html, cycle) {
  const urls = [];
  // Match patterns like href="/a/4-a1.html" or href="/b/95-b1.html" or href="/b/99-5b.html"
  // The ID format varies: could be "a1", "b23", "5b", etc.
  const regex = new RegExp(`href="/(${cycle}/\\d+-[^"]+\\.html)"`, 'g');
  let match;
  while ((match = regex.exec(html)) !== null) {
    urls.push(`${BASE_URL}/${match[1]}`);
  }
  return [...new Set(urls)]; // deduplicate
}

// Extract readings from an individual Sunday page
function extractReadings(html, url) {
  // Remove HTML tags but keep structure
  const text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#\d+;/g, '')
    .replace(/\r\n/g, '\n');

  // Extract title - look for the main heading pattern
  let sundayName = "";
  const titleMatch = html.match(/<h2[^>]*class="[^"]*contentheading[^"]*"[^>]*>([^<]+)</);
  if (titleMatch) {
    sundayName = titleMatch[1].trim();
  } else {
    // Try other heading patterns
    const h2Match = html.match(/<h2[^>]*>([^<]+)</);
    if (h2Match) sundayName = h2Match[1].trim();
  }

  // Extract Sunday ID from URL - handles both "a1" and "5b" patterns
  const idMatch = url.match(/\/([abc])\/\d+-(\w+)\.html/);
  let sundayId = idMatch ? idMatch[2] : "";
  const yearLetter = idMatch ? idMatch[1] : "";
  const year = yearLetter.toUpperCase();

  // Normalize sundayId: "5b" → "b5", ensure it starts with the cycle letter
  if (sundayId && /^\d+[abc]$/.test(sundayId)) {
    const num = sundayId.slice(0, -1);
    const letter = sundayId.slice(-1);
    sundayId = `${letter}${num}`;
  }

  const readings = {
    first: null,
    psalm: null,
    second: null,
    gospel: null,
  };

  // Readings are announced on a line of their own: "První čtení: Izajáš 2, 1-5",
  // "Druhé čtení z Písma (varianta II): …", "Evangelium (Pašije): …". Only the
  // start of a line counts — the word "evangelium" also occurs inside the texts.
  const lines = text.split('\n').map(l => l.replace(/\s+/g, " ").trim()).filter(l => l.length > 0);
  const slots = [
    ["first", "1. čtení", /^(?:první|1\.) čtení/i],
    ["second", "2. čtení", /^(?:druhé|2\.) čtení/i],
    ["gospel", "Evangelium", /^evangelium\b/i],
  ];
  for (const [slot, label, heading] of slots) {
    const key = `${sundayId}/${slot}`;
    const found = lines
      .filter(l => heading.test(l) && l.includes(":"))
      .map(l => l.slice(l.lastIndexOf(":") + 1).trim());
    const variants = found.map(raw => {
      const parsed = parseReference(SOURCE_FIXES[key] ?? raw);
      if (!parsed && !DEUTEROCANONICAL.some(b => raw.startsWith(b))) problems.push(`${key}: "${raw}"`);
      return parsed;
    });
    if (found.length === 0) problems.push(`${key}: no heading found`);
    const ref = key in VARIANTS ? variants[VARIANTS[key]] : variants.filter(Boolean).at(-1);
    if (ref) readings[slot] = { label, ...ref };
  }

  // The psalm is the first one the page mentions, usually the source of the
  // opening verses in brackets: "… (Žalm 50, 2.5)". The app does not show it.
  for (const line of lines) {
    const m = line.match(/žalm\s+(\d+\s*,\s*\d[\da-d\s.,;–-]*)/i);
    const ref = m && parseReference(SOURCE_FIXES[`${sundayId}/psalm`] ?? `Žalm ${m[1].replace(/[\s.,;–-]+$/, "")}`);
    if (!ref) continue;
    readings.psalm = { label: "Žalm", ...ref };
    break;
  }

  // Extract hymn numbers
  const hymnMatch = text.match(/(?:písně|zpěvník)[^\d]*(([\d]+[\s,]+)+[\d]+)/i);
  const hymns = hymnMatch
    ? hymnMatch[1].match(/\d+/g)?.map(Number) || []
    : [];

  return {
    year,
    sundayId,
    sundayName,
    seasonId: assignSeasonId(sundayName, sundayId),
    readings,
    hymns: hymns.length > 0 ? hymns : undefined,
  };
}

/** What the script could not read; printed at the end. */
const problems = [];

async function scrapeAllUrls(cycle) {
  const urls = new Set();

  // Always try 5 paginated index pages (each cycle has ~90 entries, 20 per page)
  for (let start = 0; start < 100; start += 20) {
    const indexUrl = `${BASE_URL}/${cycle}.html${start > 0 ? `?start=${start}` : ''}`;
    console.error(`Fetching index: ${indexUrl}`);
    const html = await fetchPage(indexUrl);

    const prevSize = urls.size;
    const pageUrls = extractArticleUrls(html, cycle);
    pageUrls.forEach(u => urls.add(u));

    // If no new URLs were found, stop
    if (urls.size === prevSize && start > 0) break;
  }

  return [...urls].sort();
}

async function scrapeCycle(cycle) {
  console.error(`\n=== Scraping cycle ${cycle.toUpperCase()} ===`);

  const urls = await scrapeAllUrls(cycle);
  console.error(`Found ${urls.length} pages for cycle ${cycle.toUpperCase()}`);

  const entries = [];

  for (const url of urls) {
    console.error(`  Fetching: ${url}`);
    const entry = extractReadings(await fetchPage(url, { keep: true }), url);
    for (const r of Object.values(entry.readings)) {
      if (r?.verseEnd !== "chapter-end") continue;
      const last = await lastVerse(r.bookNumber, r.chapter);
      r.verseEnd = last === r.verseStart ? null : last;
    }
    entries.push(entry);
  }

  return entries;
}

async function main() {
  mkdirSync(PAGES_DIR, { recursive: true });
  const allEntries = [];

  for (const cycle of ["a", "b", "c"]) {
    const entries = await scrapeCycle(cycle);
    allEntries.push(...entries);
    console.error(`Cycle ${cycle.toUpperCase()}: ${entries.length} entries scraped`);
  }

  // Output JSON
  console.log(JSON.stringify(allEntries, null, 2));

  // Summary
  console.error(`\n=== SUMMARY ===`);
  console.error(`Total entries: ${allEntries.length}`);

  const withAllReadings = allEntries.filter(e =>
    e.readings.first && e.readings.second && e.readings.gospel
  ).length;
  console.error(`Entries with all 3 main readings: ${withAllReadings}`);

  const missingAny = allEntries.filter(e =>
    !e.readings.first || !e.readings.second || !e.readings.gospel
  );
  if (missingAny.length > 0) {
    console.error(`\nEntries missing readings:`);
    for (const e of missingAny) {
      const missing = [];
      if (!e.readings.first) missing.push("first");
      if (!e.readings.psalm) missing.push("psalm");
      if (!e.readings.second) missing.push("second");
      if (!e.readings.gospel) missing.push("gospel");
      console.error(`  ${e.sundayId} "${e.sundayName}" — missing: ${missing.join(", ")}`);
    }
  }

  if (problems.length > 0) {
    console.error(`\nNOT UNDERSTOOD — check by hand:`);
    problems.forEach(p => console.error(`  ${p}`));
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
