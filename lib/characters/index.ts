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

/** System prompt for a given character × mode × locale. */
export function systemPromptFor(
  characterId: string | null | undefined,
  mode: PromptMode,
  locale: Locale,
): string {
  return getCharacter(characterId).prompts[mode][locale];
}

export { luna, kai };
export type { Character, PromptMode };
