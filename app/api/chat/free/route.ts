import { getLLMClient, ROLEPLAY_LLM_MODEL } from "@/lib/llm";
import {
  systemPromptFor,
  postHistoryHintFor,
  getCharacter,
  DEFAULT_CHARACTER_ID,
} from "@/lib/characters";
import {
  withPostHistoryHint,
  type ChatMessage,
} from "@/lib/characters/types";
import type { DrawnCard } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import {
  estimateTokens,
  hasBudgetRemaining,
  recordUsage,
} from "@/lib/db/usage";
import { hasChatQuota, isOwnerEmail } from "@/lib/db/quota";
import { isProUser } from "@/lib/db/subscriptions";


export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string;
    username?: string;
  }
}


const MAX_USER_MESSAGE_CHARS = 2000;
// Cap is generous on purpose. Luna's chat system prompt already tells
// her to keep replies short (30-80 Chinese chars typical), so most
// responses land well under this — raising the cap doesn't make her
// verbose. But when the user steers her into a reading continuation
// ("继续说说刚才没说完的") she legitimately needs the room. The old 300
// cap cut those mid-sentence; 1024 gives her enough headroom for any
// legitimate long-form continuation without blowing the token budget.
const CHAT_MAX_OUTPUT_TOKENS = 1024;

export const runtime = "nodejs";
// Extend Vercel's default 10s serverless timeout for the LLM stream.
// Matches /api/reading — LiteLLM's first token can take 10-20s under
// load; anything less and the stream dies before the reply begins.
export const maxDuration = 300;

type Body = {
  locale?: Locale;
  character_id?: string;
  // Full conversation so far, oldest first. The last turn must be a
  // user message — that's what the character is about to reply to.
  history: ChatMessage[];
};

// Free-form companion chat — uses the character's `chat` mode prompt.
// Requires auth + at least one completed reading with this character
// (break-the-ice rule). Streams the response.
export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return new Response("invalid json", { status: 400 });
  }

  if (!Array.isArray(body.history) || body.history.length === 0) {
    return new Response("missing history", { status: 400 });
  }

  const locale: Locale = body.locale === "zh" ? "zh" : "en";
  const characterId = body.character_id ?? DEFAULT_CHARACTER_ID;

  const last = body.history[body.history.length - 1];
  if (!last || last.role !== "user") {
    return new Response("history must end with a user turn", { status: 400 });
  }
  if (last.content.length > MAX_USER_MESSAGE_CHARS) {
    return new Response("message-too-long", { status: 400 });
  }

  // Auth + gate: must have a completed reading with this character.
  // Also doubles as the bridge source: the most recent completed reading
  // gets threaded into Luna's context so she doesn't feel amnesic about
  // the spread the user just did with her.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("unauthorized", { status: 401 });

  const { data: latestReading, error: gateErr } = await supabase
    .from("readings")
    .select("question, spread, interpretation, locale, created_at")
    .eq("user_id", user.id)
    .eq("character_id", characterId)
    .eq("status", "complete")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (gateErr) {
    console.error("[chat/free] gate check failed:", gateErr);
    return new Response("gate check failed", { status: 500 });
  }
  if (!latestReading) {
    return new Response("reading-required", { status: 403 });
  }

  // User-facing quota: 30 user turns per day per (user, character).
  // The UI reads the same count to show "X/30 remaining"; hitting this
  // wall pops the Pro-waitlist modal. Check before the token backstop
  // so the user-legible error fires first on normal usage.
  // Owner emails in NEXT_PUBLIC_NOCTUA_OWNER_EMAILS skip both gates so
  // the product owner can iterate without hitting their own paywall.
  // Owner emails fully bypass (dev/testing). Pro gets a higher per-day
  // cap (100 turns vs 30) — chat is the cost-heavy surface because each
  // turn carries accumulated context, so we keep a real ceiling for Pro
  // rather than letting it run unlimited.
  const ownerBypass = isOwnerEmail(user.email);
  if (!ownerBypass) {
    const pro = await isProUser(supabase, user.id);
    if (!(await hasChatQuota(supabase, user.id, characterId, pro))) {
      return new Response("quota-exceeded", { status: 429 });
    }
    // Token budget backstop. Normal users burn turns before tokens, so
    // this only trips for abusive patterns (spamming long messages).
    if (!(await hasBudgetRemaining(user.id, pro))) {
      return new Response("quota-exceeded", { status: 429 });
    }
  }

  // Measure the gap since their last reading so the bridge message can
  // tell Luna whether this is a fresh continuation or a check-in after
  // some time. No more server-generated opening line — Luna just waits
  // for the user to write something, then responds with context.
  const readingAtMs = new Date(latestReading.created_at as string).getTime();
  const minutesSinceReading = Math.max(0, (Date.now() - readingAtMs) / 60_000);

  const systemPrompt = systemPromptFor(characterId, "chat", locale);
  const bridgeMessage = buildBridgeMessage(
    latestReading as BridgeReadingRow,
    locale,
    minutesSinceReading,
  );

  // Merge system pieces into a single system message. Some LLM providers
  // (Minimax specifically) reject multiple consecutive system turns.
  const systemCombined = [systemPrompt, bridgeMessage].join("\n\n———\n\n");

  // Cap history sent to the LLM. The persistent thread grows forever;
  // without a memory-distillation system (deferred to app version) we
  // bound context at the last HISTORY_TURN_CAP turns. Luna still "sees"
  // the most recent reading via the bridge system message above, which
  // is the main thing we want her to remember long-term.
  const HISTORY_TURN_CAP = 40;
  const trimmed =
    body.history.length > HISTORY_TURN_CAP
      ? body.history.slice(-HISTORY_TURN_CAP)
      : body.history;

  const llmMessages = withPostHistoryHint(
    [
      { role: "system" as const, content: systemCombined },
      ...trimmed.map((m) => ({ role: m.role, content: m.content })),
    ],
    postHistoryHintFor(characterId, locale),
  );

  const stream = await getLLMClient().chat.completions.create({
    model: ROLEPLAY_LLM_MODEL,
    stream: true,
    temperature: 0.9,
    max_tokens: CHAT_MAX_OUTPUT_TOKENS,
    // Ask for usage in the final chunk. LiteLLM passes this through
    // on backends that support it; if we don't get it we fall back to
    // a char-length estimate below.
    stream_options: { include_usage: true },
    messages: llmMessages,
  });

  // Rough prompt size estimate — used if the provider drops usage info.
  const promptCharEstimate = llmMessages.reduce(
    (n, m) => n + (m.content?.length ?? 0),
    0,
  );

  const displayName = getCharacter(characterId).nameFor(locale);
  const encoder = new TextEncoder();
  const rs = new ReadableStream({
    async start(controller) {
      let acc = "";
      let usagePrompt = 0;
      let usageCompletion = 0;
      try {
        for await (const chunk of stream) {
          const delta = chunk.choices?.[0]?.delta?.content ?? "";
          if (delta) {
            acc += delta;
            controller.enqueue(encoder.encode(delta));
          }
          // Final usage chunk (OpenAI-compatible): choices is usually []
          // and `usage` carries the real token counts.
          const u = (chunk as { usage?: { prompt_tokens?: number; completion_tokens?: number } })
            .usage;
          if (u) {
            usagePrompt = u.prompt_tokens ?? 0;
            usageCompletion = u.completion_tokens ?? 0;
          }
        }
      } catch (err) {
        const fallback =
          locale === "zh"
            ? `\n\n（${displayName}那边安静了一下——过一会儿再试试。）`
            : `\n\n(${displayName} went quiet for a moment — try again in a minute.)`;
        controller.enqueue(encoder.encode(fallback));
        console.error("chat/free stream error:", err);
      } finally {
        controller.close();
        // Record usage regardless of stream success so a half-failed
        // generation still counts toward the budget. Fall back to
        // char-heuristic when the provider didn't give us numbers.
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

// Bridge context: the most recent reading's spread + interpretation, as
// a system message so the character has memory of what they just did
// together. We include the interpretation verbatim — short enough to
// afford — so references like "that middle card" land.

type BridgeReadingRow = {
  question: string;
  spread: DrawnCard[];
  interpretation: string | null;
  locale: Locale;
  created_at: string;
};

function describeGapZh(minutes: number): string {
  if (minutes < 60) return `${Math.max(1, Math.round(minutes))} 分钟`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} 小时`;
  const days = Math.round(hours / 24);
  return `${days} 天`;
}

function describeGapEn(minutes: number): string {
  if (minutes < 60) {
    const m = Math.max(1, Math.round(minutes));
    return m === 1 ? "a minute" : `${m} minutes`;
  }
  const hours = Math.round(minutes / 60);
  if (hours < 24) return hours === 1 ? "an hour" : `${hours} hours`;
  const days = Math.round(hours / 24);
  return days === 1 ? "a day" : `${days} days`;
}

function buildBridgeMessage(
  r: BridgeReadingRow,
  locale: Locale,
  minutesSinceReading: number,
): string {
  const recent = minutesSinceReading < 10;
  const spreadLines = r.spread
    .map((d) => {
      if (locale === "zh") {
        const state = d.reversed ? "逆位" : "正位";
        const pos =
          d.position === "past"
            ? "过去"
            : d.position === "present"
              ? "当下"
              : "未来";
        return `- ${pos}：${d.card.nameZh}，${state}`;
      }
      const state = d.reversed ? "reversed" : "upright";
      return `- ${d.position.toUpperCase()}: ${d.card.name}, ${state}`;
    })
    .join("\n");

  const interp = (r.interpretation ?? "").trim();

  if (locale === "zh") {
    const header = recent
      ? "【上一次占卜的上下文 — 你和 ta 刚刚一起做过这次解读】"
      : `【ta 上一次和你做过的占卜（大概 ${describeGapZh(minutesSinceReading)} 前）】`;
    const tail = recent
      ? "现在是那次占卜之后的聊天。你记得这些牌、你说过的话、你给出的「今晚的一点建议」。如果 ta 问起牌，按上面的内容来，**不要自己编数量、编牌名、编解读**。聊天的时候不要把整段解读再重复一遍；像朋友一样自然地接下来。"
      : "现在 ta 又来找你聊了。那次解读过去了一段时间——ta 可能还在想、可能忘了、可能有别的事想说。**不要主动把那次占卜重新推给 ta**；ta 提才聊，不提就按今天的对话来。如果 ta 问起牌，按上面的内容来，**不要自己编数量、编牌名、编解读**。";
    return [
      header,
      `ta 当时问的是：「${r.question.trim()}」`,
      `**这次一共抽了 3 张牌（不是 2 张，不是 4 张，就是 3 张：过去、当下、未来）。**`,
      spreadLines,
      ``,
      `你给 ta 的解读原文：`,
      interp,
      ``,
      tail,
    ].join("\n");
  }

  const headerEn = recent
    ? "[Context from the reading you just did together]"
    : `[Their last reading with you — about ${describeGapEn(minutesSinceReading)} ago]`;
  const tailEn = recent
    ? `This chat is happening right after that reading. You remember the cards, what you said, and the "Tonight's nudge" you closed with. If they ask about the cards, stay accurate to the above — **never invent counts, names, or interpretations**. Don't recap the whole reading; pick up from here like a friend would.`
    : `They've come back to chat after a gap. Don't push the old reading on them — if they bring it up, pick it up; if not, follow whatever they want to talk about tonight. If they ask about the cards, stay accurate to the above — **never invent counts, names, or interpretations**.`;

  return [
    headerEn,
    `They asked: "${r.question.trim()}"`,
    `**This reading used exactly 3 cards (not 2, not 4 — three: past, present, future).**`,
    spreadLines,
    ``,
    `What you told them:`,
    interp,
    ``,
    tailEn,
  ].join("\n");
}
