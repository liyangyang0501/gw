import type { Character, PromptMode } from "./types";
import type { Locale } from "@/lib/i18n";
import { luna } from "./luna";
import { kai } from "./kai";

// ─────────────────────────────────────────────────────────────
// Character registry. All runtime lookups by id go through here.
// Keeps hardcoded "luna" strings out of route handlers so adding a new
// character is one file + one row in the characters table.
// ─────────────────────────────────────────────────────────────

const REGISTRY: Record<string, Character> = {
  luna,
  kai,
};

/** Default character id when a user has no `user_character_state` row yet. */
export const DEFAULT_CHARACTER_ID = "luna";

/**
 * Look up a character by id. Falls back to Luna if the id isn't one we
 * know — a safe default is better than throwing in the read path.
 */
export function getCharacter(id: string | null | undefined): Character {
  if (!id) return REGISTRY[DEFAULT_CHARACTER_ID];
  return REGISTRY[id] ?? REGISTRY[DEFAULT_CHARACTER_ID];
}

/** System prompt for a given character × mode × locale.
 *  Character card first, scene second: Luna stays the same person across
 *  reading/chat/daily; mode only tells her what is happening now.
 */
export function systemPromptFor(
  characterId: string | null | undefined,
  mode: PromptMode,
  locale: Locale,
): string {
  const prompts = getCharacter(characterId).prompts;
  return [
    prompts.core[locale],
    prompts.examples[locale],
    prompts.scenes[mode][locale],
    prompts.safety[locale],
  ].join("\n\n———\n\n");
}

/** Short voice anchor injected after history (or folded into latest user turn)
 *  to reduce persona drift in long conversations.
 */
export function postHistoryHintFor(
  characterId: string | null | undefined,
  locale: Locale,
): string {
  return getCharacter(characterId).prompts.postHistoryHint[locale];
}

export { luna, kai };
export type { Character, PromptMode };
