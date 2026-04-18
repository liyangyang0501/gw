import { getLLMClient, LLM_MODEL } from "@/lib/llm";
import {
  systemPromptFor,
  getCharacter,
  DEFAULT_CHARACTER_ID,
} from "@/lib/characters";
import { buildReadingUserPrompt, type ChatMessage } from "@/lib/characters/types";
import type { DrawnCard } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";

export const runtime = "nodejs";

type Body = {
  question: string;
  spread: DrawnCard[];
  locale?: Locale;
  character_id?: string;
  // Full conversation after the opening reading: alternating user/assistant
  // turns, starting with the assistant's opening reading as the first item.
  history: ChatMessage[];
};

// This route handles the "continuing-the-reading" follow-up flow —
// the user already got an opening reading and is asking more. It uses
// the character's `followup` mode prompt. Free-form companion chat
// (no spread context) lives in a separate route landing in Sprint 2.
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
    body.spread.length !== 3 ||
    !Array.isArray(body.history) ||
    body.history.length === 0
  ) {
    return new Response("missing question, spread, or history", { status: 400 });
  }

  // The last turn in history must be a "user" message — that's what the
  // reader is about to answer. If somehow it isn't, reject rather than
  // produce weirdness.
  const last = body.history[body.history.length - 1];
  if (last.role !== "user") {
    return new Response("history must end with a user turn", { status: 400 });
  }

  const locale: Locale = body.locale === "zh" ? "zh" : "en";
  const characterId = body.character_id ?? DEFAULT_CHARACTER_ID;

  const stream = await getLLMClient().chat.completions.create({
    model: LLM_MODEL,
    stream: true,
    temperature: 0.85,
    messages: [
      { role: "system", content: systemPromptFor(characterId, "followup", locale) },
      {
        role: "user",
        content: buildReadingUserPrompt(body.question, body.spread, locale),
      },
      ...body.history.map((m) => ({ role: m.role, content: m.content })),
    ],
  });

  const displayName = getCharacter(characterId).nameFor(locale);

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
            ? `\n\n（${displayName}那边安静了一下——过一会儿再试试。）`
            : `\n\n(${displayName} went quiet for a moment — try again in a minute.)`;
        controller.enqueue(encoder.encode(fallback));
        console.error("followup stream error:", err);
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
