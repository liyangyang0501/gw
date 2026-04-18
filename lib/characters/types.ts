import type { DrawnCard } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";

// A Character is one of Noctua's AI readers. Luna is the main one for now;
// Kai lands in Sprint 3. Each character owns three separate prompts —
// reading / chat / daily — because the three surfaces call for different
// pacing and structure, not different voices.
//
// Metadata (name, tagline, portrait, theme color) lives in the Supabase
// `characters` table so it can change without a deploy. Prompt text lives
// here in version control so every voice change lands through review.

// - reading:  the full 3-card opening interpretation
// - followup: continuing the same reading after the user asks more
// - chat:     free-form companion chat with no spread context (Sprint 2)
// - daily:    the single-paragraph "today's card" note
export type PromptMode = "reading" | "followup" | "chat" | "daily";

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

  /**
   * System prompts, one per mode × locale. Each one is a complete
   * voice-calibrated instruction; they share themes (voice rules,
   * forbidden vocab, crisis safety) but differ in length, structure,
   * and framing by mode.
   */
  prompts: Record<PromptMode, Record<Locale, string>>;

  /** Locale-appropriate display name. Used in UI + share image. */
  nameFor(locale: Locale): string;
};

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
          ? "过去"
          : d.position === "present"
            ? "当下"
            : "未来";
      return `- ${posZh}：${d.card.nameZh}（${d.card.numeral}），${state}。传统关键词：${keys}。`;
    };
    return [
      `ta 今晚问的是：「${question.trim()}」`,
      ``,
      `你抽到的三张牌：`,
      ...spread.map(cardLine),
      ``,
      `请你以自己的口吻，用自然的中文写出这次解读。扣着 ta 的这个具体问题来回应。`,
    ].join("\n");
  }

  const cardLine = (d: DrawnCard) => {
    const state = d.reversed ? "reversed" : "upright";
    const keys = d.reversed
      ? d.card.reversedKeywords.join(", ")
      : d.card.keywords.join(", ");
    return `- ${d.position.toUpperCase()}: ${d.card.name} (${d.card.numeral}), ${state}. traditional keywords: ${keys}.`;
  };

  return [
    `The person asked: "${question.trim()}"`,
    ``,
    `You drew three cards:`,
    ...spread.map(cardLine),
    ``,
    `Write your reading for them.`,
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
