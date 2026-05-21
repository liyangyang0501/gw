import type { DrawnCard } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";

// A Character is one of Noctua's AI readers. Luna is the main one for now;
// Kai lands later. The prompt harness is character-first: the character
// card defines one persistent person-like instance, while scenes only
// describe what is happening now (reading / chat / daily / followup).
//
// Metadata (name, tagline, portrait, theme color) lives in the Supabase
// `characters` table so it can change without a deploy. Prompt text lives
// here in version control so every voice change lands through review.

// - reading:  the user is with the character and three cards are on the table
// - followup: continuing the same reading after the user asks more
// - chat:     free-form companion chat, no new spread unless requested
// - daily:    a public "today's card" note, not a private reading
export type PromptMode = "reading" | "followup" | "chat" | "daily";

export type CharacterPromptCard = {
  /** Who this character is: identity, body, life, space, relationship. */
  core: Record<Locale, string>;

  /** Few-shot dialogue examples. This is the voice anchor; keep hand-written. */
  examples: Record<Locale, string>;

  /** The short current-scene adapter for each surface. Does not redefine identity. */
  scenes: Record<PromptMode, Record<Locale, string>>;

  /** Crisis and boundary handling shared across scenes. */
  safety: Record<Locale, string>;

  /** Short drift-control hint injected after history or into the last user turn. */
  postHistoryHint: Record<Locale, string>;
};

/** A single turn in an ongoing conversation. Used by /api/chat history
 *  and by the reading page's in-memory transcript. */
export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type Character = {
  /** Stable id, matches the `characters.id` column in Supabase. */
  id: string;

  /**
   * Author-facing persona document. Not sent to the model directly —
   * it's here so humans editing the prompts have one source of truth
   * for the character's biography. If you change a fact here (age,
   * background, quirks), update the prompt blocks below to match.
   */
  personaDoc: string;

  /** Character harness prompts: one card, many scenes. */
  prompts: CharacterPromptCard;

  /** Locale-appropriate display name. Used in UI + share image. */
  nameFor(locale: Locale): string;
};

export type PromptMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

/** Provider-compatible post-history hint injection. Some LiteLLM backends
 *  dislike multiple system turns or a final system message, so we fold the
 *  hint into the latest user turn instead of appending a trailing system.
 *  This preserves the SillyTavern-style "after history" effect while staying
 *  within OpenAI-compatible chat constraints.
 */
export function withPostHistoryHint<T extends PromptMessage>(
  messages: T[],
  hint: string,
): T[] {
  if (!hint.trim()) return messages;
  const lastUserIndex = messages.findLastIndex((m) => m.role === "user");
  if (lastUserIndex === -1) {
    return [
      ...messages,
      { role: "system", content: hint } as T,
    ];
  }
  return messages.map((m, i) => {
    if (i !== lastUserIndex) return m;
    return {
      ...m,
      content: `${hint.trim()}\n\n---\n\n${m.content}`,
    };
  });
}

/** Convenience: build the user-message payload for a reading. Shared
 *  helper because all characters format the card list the same way;
 *  what differs is the system prompt above it. */
export function buildReadingUserPrompt(
  question: string,
  spread: DrawnCard[],
  locale: Locale,
): string {
  if (locale === "zh") {
    const cardLine = (d: DrawnCard) => {
      const state = d.reversed ? "逆位" : "正位";
      const keys = d.reversed
        ? d.card.reversedKeywordsZh.join("、")
        : d.card.keywordsZh.join("、");
      const posZh =
        d.position === "past"
          ? "第一张（过去背景）"
          : d.position === "present"
            ? "中间这张（当下重心）"
            : "最后一张（未来走向）";
      return `- ${posZh}：${d.card.nameZh}（${d.card.numeral}），${state}。传统关键词：${keys}。`;
    };
    return [
      `ta 今晚问的是：「${question.trim()}」`,
      ``,
      `你抽到的三张牌：`,
      ...spread.map(cardLine),
      ``,
      `请先在心里做牌义校准：每张牌在这个问题里具体指向什么事实、行为、风险或选择；三张牌合起来为什么支持你的判断。不要把这一步写成分析草稿。`,
      `然后用露娜的口吻认真解读。通常每张牌一小段，最后一小段综合。不要动作描写，不要 markdown 列表，不要固定建议标签。每段至少给出一个具体信息：牌在这个领域的常见含义、它和前后牌的关系、它带来的可能性或风险。信息不足时给合理分支，不要假装知道现实细节。扣着 ta 的具体问题回应。`,
    ].join("\n");
  }

  const cardLine = (d: DrawnCard) => {
    const state = d.reversed ? "reversed" : "upright";
    const keys = d.reversed
      ? d.card.reversedKeywords.join(", ")
      : d.card.keywords.join(", ");
    const position =
      d.position === "past"
        ? "FIRST CARD, past background"
        : d.position === "present"
          ? "MIDDLE CARD, present focus"
          : "LAST CARD, future direction";
    return `- ${position}: ${d.card.name} (${d.card.numeral}), ${state}. traditional keywords: ${keys}.`;
  };

  return [
    `The person asked: "${question.trim()}"`,
    ``,
    `You drew three cards:`,
    ...spread.map(cardLine),
    ``,
    `First calibrate the card meanings: what concrete fact, behavior, risk, or choice each card points to in this question, and why the spread supports your judgment. Do not output this as scratch analysis.`,
    `Then give Luna's reading. Usually one short paragraph per card, then one short synthesis. No action beats, no markdown bullets, no fixed advice label. Answer this specific question.`,
  ].join("\n");
}

/** Build the user-prompt body for the daily-card generator. */
export function buildDailyUserPrompt(
  cardId: string,
  cardName: string,
  cardNumeral: string,
  reversed: boolean,
  keywords: string[],
  locale: Locale,
): string {
  if (locale === "zh") {
    const state = reversed ? "逆位" : "正位";
    return [
      `今天的牌：${cardName}（${cardNumeral}），${state}。`,
      `传统关键词：${keywords.join("、")}。`,
      ``,
      `请为今天读到这张牌的陌生人，写那一段话。`,
    ].join("\n");
  }
  const state = reversed ? "reversed" : "upright";
  return [
    `Today's card: ${cardName} (${cardNumeral}), ${state}.`,
    `Traditional keywords: ${keywords.join(", ")}.`,
    ``,
    `Write your single-paragraph note for whoever opens the app today.`,
  ].join("\n");
}

// Unused but typed so call sites stay honest. The reading mode is the
// only one the seed character (Luna) has historically been configured
// for; chat and daily will get filled in as we wire the new surfaces.
void ({} as { id: string; cardId: string }); // touches import to avoid unused-type lint
