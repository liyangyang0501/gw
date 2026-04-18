import { getLLMClient, LLM_MODEL } from "@/lib/llm";
import {
  systemPromptFor,
  getCharacter,
  DEFAULT_CHARACTER_ID,
} from "@/lib/characters";
import type { ChatMessage } from "@/lib/characters/types";
import type { DrawnCard } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import {
  estimateTokens,
  hasBudgetRemaining,
  recordUsage,
} from "@/lib/db/usage";

const MAX_USER_MESSAGE_CHARS = 2000;
const CHAT_MAX_OUTPUT_TOKENS = 300;

export const runtime = "nodejs";

type Body = {
  locale?: Locale;
  character_id?: string;
  // Full conversation so far, oldest first. The last turn must be a
  // user message — that's what the character is about to reply to.
  // On first load (generating the opening line) pass an empty array.
  history: ChatMessage[];
  // When true, we're asking for the character's opening line on a
  // fresh thread. history must be empty. Skips the "must end with user"
  // check and passes a one-line system nudge.
  opening?: boolean;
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

  if (!Array.isArray(body.history)) {
    return new Response("missing history", { status: 400 });
  }

  const locale: Locale = body.locale === "zh" ? "zh" : "en";
  const characterId = body.character_id ?? DEFAULT_CHARACTER_ID;
  const opening = body.opening === true;

  if (opening && body.history.length !== 0) {
    return new Response("opening requires empty history", { status: 400 });
  }
  if (!opening) {
    const last = body.history[body.history.length - 1];
    if (!last || last.role !== "user") {
      return new Response("history must end with a user turn", { status: 400 });
    }
    if (last.content.length > MAX_USER_MESSAGE_CHARS) {
      return new Response("message-too-long", { status: 400 });
    }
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

  // Daily budget guard. If the user has already burned their token
  // allowance today, reject before spending LLM cost on them. Global
  // LiteLLM budget is the outer backstop.
  if (!(await hasBudgetRemaining(user.id))) {
    return new Response("daily-budget-exceeded", { status: 429 });
  }

  // How long ago was their last reading? This changes how Luna opens —
  // "just finished together" (Path 1) wants a quiet no-greeting
  // continuation; "opened chat separately" (Path 2) is a real check-in
  // where a warm hello is the right move.
  const readingAtMs = new Date(latestReading.created_at as string).getTime();
  const minutesSinceReading = Math.max(0, (Date.now() - readingAtMs) / 60_000);
  const recentReading = minutesSinceReading < 10;

  const systemPrompt = systemPromptFor(characterId, "chat", locale);
  const bridgeMessage = buildBridgeMessage(
    latestReading as BridgeReadingRow,
    locale,
    minutesSinceReading,
  );

  // Opening-line nudge — two variants:
  //  - Path 1 (recent): user clicked through from reading seconds ago →
  //    NO greeting, NO reunion language, just mark the quiet moment.
  //  - Path 2 (stale): user opened chat from the landing or navbar after
  //    some time → a warm hello IS the right move because there was
  //    actually a pause.
  const openingNudgeEn = recentReading
    ? `You and the person have been together this whole time — they just finished the reading with you seconds ago and moved to chat. There has been NO absence, NO arrival, NO reunion. Write ONE very short line marking this quiet moment (not a greeting). DO NOT use arrival/return language (no "you're back", "there you are", "welcome", "you made it"). DO NOT ask about the reading. DO NOT mention the cards. DO NOT ask any question.\nGood: "take your time." / "no rush." / "mm." / "i'm here."\nBad: "you're back." / "there you are." / "how was that?"`
    : `The person is opening chat with you after a gap — their last reading with you was a while ago. A warm short greeting IS the right move here, because there was actually a pause. Keep it to ONE short sentence. Low-key, not performative. DO NOT mention the past reading unless they bring it up. DO NOT ask a big question.\nGood: "hey." / "you're here." / "been a minute." / "evening."\nBad: "how did the reading go?" / anything ending in a question about the cards.`;

  const openingNudgeZh = recentReading
    ? `你和 ta 这一路都在一起——ta 几秒钟前刚跟你做完占卜，直接滑到了聊天。没有离开、没有回来、没有重逢。写一句非常短的承接（不是打招呼），标记这个安静的瞬间。不要用「回来」「来了」「到了」「久等」「欢迎」这种 reunion 词——ta 根本没离开过你。不要问 ta 占卜感受。不要提牌。不要抛任何问题（不能以问号结尾）。\n好的例子：「慢慢来。」「不急。」「嗯。」「在呢。」「咱俩再坐一会儿。」\n坏的例子：「回来了。」「你来了。」「久等。」「牌的事怎么样？」`
    : `ta 是隔了一段时间又来找你聊了（上次你们的占卜已经过去一阵）。这里用一声 reunion 招呼是对的，因为中间真的断开过。写一句短短的、温和的问候（一句就好）。克制一点，不要表演。不要主动提以前那次占卜，除非 ta 先开口。不要抛大问题。\n好的例子：「嗨。」「嘿，你来了。」「晚上好。」「坐。」\n坏的例子：「上次那次占卜后来怎么样？」「想回去聊哪张牌？」`;

  // Merge system pieces into a single system message — some LLM providers
  // reject multiple consecutive system turns, and the opening branch would
  // otherwise send zero user/assistant turns, which Minimax rejects as
  // "chat content is empty".
  const systemCombined = opening
    ? [systemPrompt, bridgeMessage, locale === "zh" ? openingNudgeZh : openingNudgeEn].join("\n\n———\n\n")
    : [systemPrompt, bridgeMessage].join("\n\n———\n\n");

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

  const llmMessages = opening
    ? [
        { role: "system" as const, content: systemCombined },
        // Minimum-viable user turn so the model has something to reply to.
        // The opening instructions live in systemCombined above.
        {
          role: "user" as const,
          content: locale === "zh" ? "（我打开了聊天）" : "(I opened chat)",
        },
      ]
    : [
        { role: "system" as const, content: systemCombined },
        ...trimmed.map((m) => ({ role: m.role, content: m.content })),
      ];

  const stream = await getLLMClient().chat.completions.create({
    model: LLM_MODEL,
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
