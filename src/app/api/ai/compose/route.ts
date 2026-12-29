import { getAiClient, MODELS, textStreamResponse, notConfigured } from "@/lib/ai/client";
import { COMPOSE_SYSTEM, LIMITS } from "@/lib/ai/prompts";

export const runtime = "nodejs";

/** One piece of the desk, in reading order. */
type Part =
  | { kind: "text"; text: string }
  /** Notes standing side by side: a place still waiting for its sentences. */
  | { kind: "notes"; notes: string[]; write?: boolean; previous?: string };

interface ComposeRequest {
  sunday: string;
  /** The readings the notes come from. */
  readings: { label: string; reference: string; text: string }[];
  parts: Part[];
}

const clean = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/**
 * Turns the notes a preacher has laid out on the desk into sentences that grow
 * out of what stands before and after them. Her own sentences are context
 * only, never returned. Streams „## 1", text, „## 2", text… — one section for
 * each place to write.
 */
export async function POST(req: Request) {
  const client = getAiClient();
  if (!client) return notConfigured();

  let body: ComposeRequest;
  try {
    body = (await req.json()) as ComposeRequest;
  } catch {
    return Response.json({ error: "Neplatný požadavek." }, { status: 400 });
  }

  let place = 0;
  const desk = (Array.isArray(body.parts) ? body.parts : [])
    .map((p) => {
      if (p.kind === "text") return clean(p.text, LIMITS.feedbackTextChars);
      const notes = (Array.isArray(p.notes) ? p.notes : [])
        .map((n) => clean(n, 3000))
        .filter(Boolean)
        .map((n) => `- ${n}`)
        .join("\n");
      if (!notes) return "";
      if (!p.write) return `[poznámky, které zatím zůstávají v bodech]\n${notes}`;
      place += 1;
      const previous = clean(p.previous, 2000);
      return `[MÍSTO ${place}]\n${notes}${previous ? `\n(Minulý pokus, který se nehodil, napiš to jinak: ${previous})` : ""}\n[KONEC MÍSTA ${place}]`;
    })
    .filter(Boolean)
    .join("\n\n");
  if (!place) return Response.json({ error: "Na ploše nejsou žádné poznámky." }, { status: 400 });
  if (desk.length > LIMITS.feedbackTextChars) {
    return Response.json({ error: "Text je na jedno dopsání moc dlouhý." }, { status: 413 });
  }

  const readings = (Array.isArray(body.readings) ? body.readings : [])
    .slice(0, 3)
    .map((r) => `${clean(r.label, 40)}, ${clean(r.reference, 80)}\n${clean(r.text, LIMITS.termContextChars)}`)
    .join("\n\n");

  const stream = client.messages.stream({
    model: MODELS.writing,
    max_tokens: LIMITS.composeMaxTokens,
    system: COMPOSE_SYSTEM,
    output_config: { effort: "medium" },
    messages: [
      {
        role: "user",
        content: `Neděle: ${clean(body.sunday, 120)}\n\nNedělní čtení:\n\n${readings}\n\nPlocha faráře, v pořadí, jak má kázání znít:\n\n${desk}`,
      },
    ],
  });
  return textStreamResponse(stream);
}
