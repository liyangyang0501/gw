import { getLLMClient, LLM_MODEL } from "@/lib/llm";
import { systemPromptFor, getCharacter, DEFAULT_CHARACTER_ID } from "@/lib/characters";
import { buildReadingUserPrompt } from "@/lib/characters/types";
import type { DrawnCard } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import {
  estimateTokens,
  hasBudgetRemaining,
  recordUsage,
} from "@/lib/db/usage";
import { hasReadingQuota, isOwnerEmail } from "@/lib/db/quota";
import { isProUser } from "@/lib/db/subscriptions";
import { TRUNCATION_NOTE } from "@/lib/reading/truncation";

export const runtime = "nodejs";
// 300s — Hobby plan ceiling, also the Pro plan ceiling on serverless
// functions. We need every second of it because glm-5.1 is a reasoning
// model: it can spend 30-90s thinking before the stream begins. If
// readings still 504 in prod, the only structural fixes are (a) switch
// off a reasoning model via LITELLM_MODEL=deepseek-v3.2, or (b) move
// the route off serverless onto Vercel Edge / Fluid Compute.
export const maxDuration = 300;

const MAX_QUESTION_CHARS = 1000;
// Luna's reading prompt asks for ~180-260 words (EN) / ~300-400 chars (ZH).
// 800 was chronically too tight: a normal three-card walk-through hit the
// length cap mid-final-card and the stream ended without a stop token, so
// the user just saw the prose stop mid-sentence (e.g. "教皇正位落在未来。
// 它在说"). 1400 fits the longest legitimate ZH reading with headroom and
// still keeps a single response well below the per-day token budget.
const READING_MAX_OUTPUT_TOKENS = 1400;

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
  if (body.question.length > MAX_QUESTION_CHARS) {
    return new Response("question-too-long", { status: 400 });
  }

  const locale: Locale = body.locale === "zh" ? "zh" : "en";
  const characterId = body.character_id ?? DEFAULT_CHARACTER_ID;

  // Auth + daily-budget gate. Readings are the most token-heavy surface
  // (Luna writes 180-260 words), so they count against the same per-user
  // daily ceiling that chat uses.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("unauthorized", { status: 401 });
  // Owner emails fully bypass (dev/testing). Pro gets higher limits, not
  // a bypass — we still need a ceiling so a rogue Pro account can't burn
  // unlimited token cost on an $8 subscription.
  const ownerBypass = isOwnerEmail(user.email);
  if (!ownerBypass) {
    const pro = await isProUser(supabase, user.id);
    if (!(await hasReadingQuota(supabase, user.id, characterId, pro))) {
      return new Response("quota-exceeded", { status: 429 });
    }
    if (!(await hasBudgetRemaining(user.id, pro))) {
      return new Response("quota-exceeded", { status: 429 });
    }
  }

  const messages = [
    { role: "system" as const, content: systemPromptFor(characterId, "reading", locale) },
    {
      role: "user" as const,
      content: buildReadingUserPrompt(body.question, body.spread, locale),
    },
  ];

  const stream = await getLLMClient().chat.completions.create({
    model: LLM_MODEL,
    stream: true,
    temperature: 0.85,
    max_tokens: READING_MAX_OUTPUT_TOKENS,
    stream_options: { include_usage: true },
    messages,
  });

  const promptCharEstimate = messages.reduce(
    (n, m) => n + (m.content?.length ?? 0),
    0,
  );

  // Error copy mentions the reader by name so when Kai ships the fallback
  // reads "Kai fell silent" not "Luna fell silent".
  const character = getCharacter(characterId);
  const displayName = character.nameFor(locale);

  const encoder = new TextEncoder();
  const rs = new ReadableStream({
    async start(controller) {
      let acc = "";
      let usagePrompt = 0;
      let usageCompletion = 0;
      let finishReason: string | null = null;
      try {
        for await (const chunk of stream) {
          const delta = chunk.choices?.[0]?.delta?.content ?? "";
          if (delta) {
            acc += delta;
            controller.enqueue(encoder.encode(delta));
          }
          const fr = chunk.choices?.[0]?.finish_reason;
          if (fr) finishReason = fr;
          const u = (chunk as { usage?: { prompt_tokens?: number; completion_tokens?: number } })
            .usage;
          if (u) {
            usagePrompt = u.prompt_tokens ?? 0;
            usageCompletion = u.completion_tokens ?? 0;
          }
        }
        // finish_reason="length" means the model hit max_tokens mid-thought.
        // The stream ends without punctuation and the user is left staring
        // at half a sentence. Append a soft truncation marker so the cut
        // is at least legible, and log it so we can tell whether the cap
        // needs another bump.
        if (finishReason === "length") {
          const truncationNote = TRUNCATION_NOTE[locale];
          controller.enqueue(encoder.encode(truncationNote));
          acc += truncationNote;
          console.warn(
            `[reading] truncated by length cap user=${user.id} completion_tokens=${usageCompletion}`,
          );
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
        const promptTokens = usagePrompt || estimateTokens("x".repeat(promptCharEstimate));
        const completionTokens = usageCompletion || estimateTokens(acc);
        void recordUsage(user.id, promptTokens, completionTokens);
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
