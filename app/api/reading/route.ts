import OpenAI from "openai";
import { systemPromptFor, buildReadingPrompt } from "@/lib/luna-prompt";
import type { DrawnCard } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";

export const runtime = "nodejs";

const client = new OpenAI({
  apiKey: process.env.LITELLM_API_KEY,
  baseURL: process.env.LITELLM_BASE_URL,
});

const MODEL = process.env.LITELLM_MODEL ?? "minimax-m2.7";

type Body = { question: string; spread: DrawnCard[]; locale?: Locale };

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

  const stream = await client.chat.completions.create({
    model: MODEL,
    stream: true,
    temperature: 0.85,
    messages: [
      { role: "system", content: systemPromptFor(locale) },
      {
        role: "user",
        content: buildReadingPrompt(body.question, body.spread, locale),
      },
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
            ? "\n\n（露娜那边安静了一下——我们之间的线暂时断了。过一会儿再试试。）"
            : "\n\n(Luna fell silent for a moment — the line between us went quiet. Try again in a minute.)";
        controller.enqueue(encoder.encode(fallback));
        console.error("luna stream error:", err);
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
