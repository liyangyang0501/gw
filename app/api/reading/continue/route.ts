import { getLLMClient, ROLEPLAY_LLM_MODEL } from "@/lib/llm";
import {
  systemPromptFor,
  postHistoryHintFor,
  getCharacter,
  DEFAULT_CHARACTER_ID,
} from "@/lib/characters";
import {
  buildReadingUserPrompt,
  withPostHistoryHint,
} from "@/lib/characters/types";
import type { DrawnCard } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import {
  estimateTokens,
  hasBudgetRemaining,
  recordUsage,
} from "@/lib/db/usage";
import { isOwnerEmail } from "@/lib/db/quota";
import { stripTruncationNote, TRUNCATION_NOTE } from "@/lib/reading/truncation";

// Continuation endpoint for readings that hit the max_tokens cap and
// ended with the soft pause note. Reuses the same character voice and
// spread context as the original reading; feeds the prior interpretation
// (with its pause note stripped) back as an assistant turn so Luna picks
// up exactly where she left off without re-stating the spread.
//
// Doesn't count against the daily reading quota — this is finishing a
// reading the user already paid for, not starting a new one. The token
// budget backstop still applies so abuse can't push past the daily cap.

export const runtime = "nodejs";
// Same first-token budget as /api/reading.
export const maxDuration = 300;

const CONTINUE_MAX_OUTPUT_TOKENS = 1400;

type Body = {
  reading_id: string;
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return new Response("invalid json", { status: 400 });
  }
  if (!body.reading_id) {
    return new Response("missing reading_id", { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("unauthorized", { status: 401 });

  const ownerBypass = isOwnerEmail(user.email);
  if (!ownerBypass) {
    if (!(await hasBudgetRemaining(user.id))) {
      return new Response("quota-exceeded", { status: 429 });
    }
  }

  // RLS would already filter foreign rows, but the eq(user_id) keeps
  // this honest under any future policy change.
  const { data: row, error } = await supabase
    .from("readings")
    .select("question, spread, interpretation, locale, character_id")
    .eq("id", body.reading_id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) {
    console.error("[reading/continue] fetch failed:", error);
    return new Response("fetch-failed", { status: 500 });
  }
  if (!row || !row.interpretation) {
    return new Response("nothing-to-continue", { status: 404 });
  }

  const locale: Locale = row.locale === "zh" ? "zh" : "en";
  const characterId = (row.character_id as string) ?? DEFAULT_CHARACTER_ID;
  const cleanedPrior = stripTruncationNote(row.interpretation as string);
  const spread = row.spread as DrawnCard[];

  const continuationAsk =
    locale === "zh"
      ? "从你刚才停下的地方接着说完。不要重复已经说过的话，也不要重新开头——直接续写下去。"
      : "Pick up exactly where you paused and finish the reading. Don't repeat anything you already said, and don't restart — just continue the thought.";

  const messages = withPostHistoryHint(
    [
      {
        role: "system" as const,
        content: systemPromptFor(characterId, "followup", locale),
      },
      {
        role: "user" as const,
        content: buildReadingUserPrompt(row.question as string, spread, locale),
      },
      { role: "assistant" as const, content: cleanedPrior },
      { role: "user" as const, content: continuationAsk },
    ],
    postHistoryHintFor(characterId, locale),
  );

  const stream = await getLLMClient().chat.completions.create({
    model: ROLEPLAY_LLM_MODEL,
    stream: true,
    temperature: 0.65,
    max_tokens: CONTINUE_MAX_OUTPUT_TOKENS,
    stream_options: { include_usage: true },
    messages,
  });

  const promptCharEstimate = messages.reduce(
    (n, m) => n + (m.content?.length ?? 0),
    0,
  );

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
        if (finishReason === "length") {
          const truncationNote = TRUNCATION_NOTE[locale];
          controller.enqueue(encoder.encode(truncationNote));
          acc += truncationNote;
          console.warn(
            `[reading/continue] truncated again user=${user.id} completion_tokens=${usageCompletion}`,
          );
        }
      } catch (err) {
        const fallback =
          locale === "zh"
            ? `\n\n（${displayName}那边安静了一下——我们之间的线暂时断了。过一会儿再试试。）`
            : `\n\n(${displayName} fell silent for a moment — the line between us went quiet. Try again in a minute.)`;
        controller.enqueue(encoder.encode(fallback));
        console.error("reading/continue stream error:", err);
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
