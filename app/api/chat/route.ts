import OpenAI from "openai";
import {
  chatSystemPromptFor,
  buildReadingPrompt,
  type ChatMessage,
} from "@/lib/luna-prompt";
import type { DrawnCard } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";

export const runtime = "nodejs";

const client = new OpenAI({
  apiKey: process.env.LITELLM_API_KEY,
  baseURL: process.env.LITELLM_BASE_URL,
});

const MODEL = process.env.LITELLM_MODEL ?? "minimax-m2.7";

type Body = {
  question: string;
  spread: DrawnCard[];
  locale?: Locale;
  // Full conversation after the opening reading: alternating user/assistant
  // turns, starting with the assistant's opening reading as the first item.
  // Example: [
  //   { role: "assistant", content: <opening reading> },
  //   { role: "user", content: <first follow-up> },
  //   { role: "assistant", content: <first reply> },   // optional, if any
  //   { role: "user", content: <next follow-up> },     // the new turn
  // ]
  history: ChatMessage[];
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
    body.spread.length !== 3 ||
    !Array.isArray(body.history) ||
    body.history.length === 0
  ) {
    return new Response("missing question, spread, or history", { status: 400 });
  }

  // The last turn in history must be a "user" message — that's what Luna is
  // about to answer. If somehow it isn't, reject rather than produce weirdness.
  const last = body.history[body.history.length - 1];
  if (last.role !== "user") {
    return new Response("history must end with a user turn", { status: 400 });
  }

  const locale: Locale = body.locale === "zh" ? "zh" : "en";

  const stream = await client.chat.completions.create({
    model: MODEL,
    stream: true,
    temperature: 0.85,
    messages: [
      { role: "system", content: chatSystemPromptFor(locale) },
      { role: "user", content: buildReadingPrompt(body.question, body.spread, locale) },
      ...body.history.map((m) => ({ role: m.role, content: m.content })),
    ],
  });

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
            ? "\n\n（露娜那边安静了一下——过一会儿再试试。）"
            : "\n\n(Luna went quiet for a moment — try again in a minute.)";
        controller.enqueue(encoder.encode(fallback));
        console.error("luna chat stream error:", err);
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
