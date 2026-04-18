import { getLLMClient, LLM_MODEL } from "@/lib/llm";
import { systemPromptFor, getCharacter, DEFAULT_CHARACTER_ID } from "@/lib/characters";
import { buildReadingUserPrompt } from "@/lib/characters/types";
import type { DrawnCard } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";

export const runtime = "nodejs";

type Body = {
  question: string;
  spread: DrawnCard[];
  locale?: Locale;
  character_id?: string;
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return new Response("invalid json", { status: 400 });
  }

  if (
    !body.question?.trim() ||
    !Array.isArray(body.spread) ||
    body.spread.length !== 3
  ) {
    return new Response("missing question or spread", { status: 400 });
  }

  const locale: Locale = body.locale === "zh" ? "zh" : "en";
  const characterId = body.character_id ?? DEFAULT_CHARACTER_ID;

  const stream = await getLLMClient().chat.completions.create({
    model: LLM_MODEL,
    stream: true,
    temperature: 0.85,
    messages: [
      { role: "system", content: systemPromptFor(characterId, "reading", locale) },
      {
        role: "user",
        content: buildReadingUserPrompt(body.question, body.spread, locale),
      },
    ],
  });

  // Error copy mentions the reader by name so when Kai ships the fallback
  // reads "Kai fell silent" not "Luna fell silent".
  const character = getCharacter(characterId);
  const displayName = character.nameFor(locale);

  const encoder = new TextEncoder();
  const rs = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const delta = chunk.choices?.[0]?.delta?.content ?? "";
          if (delta) controller.enqueue(encoder.encode(delta));
        }
      } catch (err) {
        const fallback =
          locale === "zh"
            ? `\n\n（${displayName}那边安静了一下——我们之间的线暂时断了。过一会儿再试试。）`
            : `\n\n(${displayName} fell silent for a moment — the line between us went quiet. Try again in a minute.)`;
        controller.enqueue(encoder.encode(fallback));
        console.error("reading stream error:", err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(rs, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
