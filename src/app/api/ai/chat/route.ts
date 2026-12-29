import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { getAiClient, MODELS, notConfigured } from "@/lib/ai/client";
import { CHAT_SYSTEM, LIMITS } from "@/lib/ai/prompts";
import { describeAiError, describeStop } from "@/lib/ai/errors";
import { GOAL, type ChatRequest } from "@/lib/sermon-chat";

export const runtime = "nodejs";
// Expanding several places at once takes a while, and nothing is streamed.
export const maxDuration = 180;

const ChatSchema = z.object({
  reply: z.string(),
  places: z.array(
    z.object({
      paragraph: z.number(),
      why: z.string(),
      noteIds: z.array(z.string()),
      question: z.string(),
    }),
  ),
  edits: z.array(
    z.object({
      paragraph: z.number(),
      mode: z.enum(["append", "insertAfter", "replace", "newParagraph"]),
      anchor: z.string(),
      text: z.string(),
      noteIds: z.array(z.string()),
    }),
  ),
});

const clean = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const list = <T,>(v: T[] | undefined, max: number): T[] => (Array.isArray(v) ? v.slice(0, max) : []);

/**
 * One turn of the conversation about the sermon. The answer comes back as
 * data, not prose: what to say, which places to offer, and changes that name
 * the exact words they belong to, so they can stand in the text as offers.
 */
export async function POST(req: Request) {
  const client = getAiClient();
  if (!client) return notConfigured();

  let body: ChatRequest;
  try {
    body = (await req.json()) as ChatRequest;
  } catch {
    return Response.json({ error: "Neplatný požadavek." }, { status: 400 });
  }
  const message = clean(body.message, 4000);
  const paragraphs = list(body.paragraphs, 200);
  if (!message) return Response.json({ error: "Chybí zpráva." }, { status: 400 });
  if (!paragraphs.length) {
    return Response.json({ error: "Zatím není o čem mluvit. Napiš nejdřív kousek kázání." }, { status: 400 });
  }
  const sermon = paragraphs
    .map((p, i) => `[${i + 1}] ${String(p.text ?? "").trim() || "(zatím prázdné)"}${p.offered ? `\n(S návrhy, o kterých farář ještě nerozhodl, by odstavec zněl: ${p.offered})` : ""}`)
    .join("\n\n");
  if (sermon.length > LIMITS.feedbackTextChars * 2) {
    return Response.json({ error: "Kázání je na jeden průchod moc dlouhé." }, { status: 413 });
  }

  const readings = list(body.readings, 3)
    .map((r) => `${clean(r.label, 40)}, ${clean(r.reference, 80)}\n${clean(r.text, LIMITS.termContextChars)}`)
    .join("\n\n");
  const notes = list(body.notes, 80)
    .map((n) => `- (${clean(n.id, 60)}) ${clean(n.text, 1200)}`)
    .join("\n")
    .slice(0, LIMITS.mirrorNotesChars);
  const preparation = list(body.preparation, 20)
    .map((p) => `- ${clean(p, 1500)}`)
    .join("\n")
    .slice(0, LIMITS.feedbackContextChars);
  const history = list(body.history, 12)
    .map((h) => `${h.who === "me" ? "Farář" : "Ty"}: ${clean(h.text, 2500)}`)
    .join("\n");
  const passages = list(body.passages, 20)
    .map((p) => `- v odstavci ${Number(p.paragraph)}: „${clean(p.quote, 4000)}“`)
    .join("\n");

  try {
    const response = await client.messages.parse({
      model: MODELS.writing,
      max_tokens: LIMITS.chatMaxTokens,
      system: CHAT_SYSTEM,
      output_config: { effort: "low", format: zodOutputFormat(ChatSchema) },
      messages: [
        {
          role: "user",
          content: [
            `Neděle: ${clean(body.sunday, 120)}`,
            `Nedělní čtení:\n${readings || "(nejsou načtená)"}`,
            `Příprava faráře:\n${preparation || "- (nic)"}`,
            `Poznámky, které v kázání ještě nejsou:\n${notes || "- (žádné)"}`,
            `Kázání (asi ${Number(body.minutes) || 0} min čtení, cíl je ${GOAL}):\n\n${sermon}`,
            history && `Dosavadní rozhovor:\n${history}`,
            passages && `Farář označil pasáže:\n${passages}`,
            `Farář teď píše:\n${message}`,
          ]
            .filter(Boolean)
            .join("\n\n---\n\n"),
        },
      ],
    });
    const problem = describeStop(response.stop_reason);
    if (problem) return Response.json({ error: problem }, { status: 502 });
    const out = response.parsed_output;
    if (!out) return Response.json({ error: "Odpověď se nepodařilo sestavit. Zkus to znovu." }, { status: 502 });
    const known = (n: number) => Number.isInteger(n) && n >= 1 && n <= paragraphs.length;
    return Response.json({
      reply: out.reply.trim(),
      places: out.places.filter((p) => known(p.paragraph)).slice(0, 6),
      edits: out.edits.filter((e) => known(e.paragraph)),
    });
  } catch (e) {
    const { message: error, status } = describeAiError(e);
    return Response.json({ error }, { status });
  }
}
