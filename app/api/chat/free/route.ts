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

  const systemPrompt = systemPromptFor(characterId, "chat", locale);
  const bridgeMessage = buildBridgeMessage(
    latestReading as BridgeReadingRow,
    locale,
  );

  // Opening-line nudge: give the model a tiny instruction rather than
  // relying on a user message. Keeps the chat prompt contract clean.
  const openingNudgeEn =
    "This is the first time the person has opened chat with you after the reading above. Write a single short opening — one or two sentences, no more. You can lightly acknowledge what you just did together (a word, a half-sentence — not a recap). Leave space for them to say anything, or nothing. Don't re-interpret the cards. Don't ask a big question.";
  const openingNudgeZh =
    "这是 ta 占卜结束后第一次打开聊天。写一条短短的开场：一到两句就够。可以轻轻带一下你们刚刚一起做的那次占卜（一两个字、半句话就够——不是复述）。然后把空间留给 ta，ta 想说什么都可以，什么都不说也可以。不要重新解读牌。不要抛一个大问题。";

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
    messages: llmMessages,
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
        console.error("chat/free stream error:", err);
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

function buildBridgeMessage(r: BridgeReadingRow, locale: Locale): string {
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
    return [
      "【上一次占卜的上下文 — 你和 ta 刚刚一起做过这次解读】",
      `ta 当时问的是：「${r.question.trim()}」`,
      `你抽到的三张牌：`,
      spreadLines,
      ``,
      `你给 ta 的解读原文：`,
      interp,
      ``,
      `现在是那次占卜之后的聊天。你记得这些牌、你说过的话、你给出的「今晚的一点建议」。聊天的时候不要把整段解读再重复一遍；像朋友一样自然地接下来。`,
    ].join("\n");
  }

  return [
    "[Context from the reading you just did together]",
    `They asked: "${r.question.trim()}"`,
    `You drew three cards:`,
    spreadLines,
    ``,
    `What you told them:`,
    interp,
    ``,
    `This chat is happening right after that reading. You remember the cards, what you said, and the "Tonight's nudge" you closed with. Don't recap the whole reading — just pick up from here like a friend would.`,
  ].join("\n");
}
