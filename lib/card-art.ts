// Registry of which cards have a painted art pack available per character.
// Served from public/cards/<character>/<card-id>.png. As the Luna deck is
// illustrated card-by-card (see art/style-bible.md), add the card-id here
// when its PNG lands — that's the switch that flips TarotCard from the
// code-drawn CardFace to the painted image.
//
// Kept as a static set so client code doesn't need a fetch to know what's
// available (and doesn't need a build step to re-read the public dir).

type CharacterId = "luna" | "kai";

const LUNA_ART: ReadonlySet<string> = new Set([
  "hermit",         // IX — anchor card, 2026-04-19
  "fool",           // 0 — 2026-04-19
  "moon",           // XVIII — 2026-04-19 (v2 with cream background)
  "magician",       // I — 2026-04-19
  "high_priestess", // II — 2026-04-19
  "hierophant",     // V — 2026-04-19 (v2.5 face-visible + head marker)
  "lovers",         // VI — 2026-04-19 (v2.3 explicit m+f)
  "empress",        // III — 2026-04-19
  "emperor",        // IV — 2026-04-19 (v2.9 + v3 touchup 2026-04-20)
  "chariot",        // VII — 2026-04-19
  "strength",       // VIII — 2026-04-19
  "justice",        // XI — 2026-04-19
  "death",          // XIII — 2026-04-19
  "devil",          // XV — 2026-04-19
  "wheel",          // X — 2026-04-20
  "hanged",         // XII — 2026-04-20
  "temperance",     // XIV — 2026-04-20
  "tower",          // XVI — 2026-04-20
  "star",           // XVII — 2026-04-20
  "sun",            // XIX — 2026-04-20
  "judgement",      // XX — 2026-04-20
  "world",          // XXI — 2026-04-20
  // Minor arcana — GPT-Image-2 batch, landed 2026-06-10.
  // Wands (complete)
  "wands_ace", "wands_2", "wands_3", "wands_4", "wands_5", "wands_6",
  "wands_7", "wands_8", "wands_9", "wands_10",
  "wands_page", "wands_knight", "wands_queen", "wands_king",
  // Cups (complete)
  "cups_ace", "cups_2", "cups_3", "cups_4", "cups_5", "cups_6",
  "cups_7", "cups_8", "cups_9", "cups_10",
  "cups_page", "cups_knight", "cups_queen", "cups_king",
  // Swords — swords_3 not yet generated; it stays code-drawn until then
  "swords_ace", "swords_2", "swords_4", "swords_5", "swords_6",
  "swords_7", "swords_8", "swords_9", "swords_10",
  "swords_page", "swords_knight", "swords_queen", "swords_king",
  // Pentacles (complete)
  "pentacles_ace", "pentacles_2", "pentacles_3", "pentacles_4", "pentacles_5",
  "pentacles_6", "pentacles_7", "pentacles_8", "pentacles_9", "pentacles_10",
  "pentacles_page", "pentacles_knight", "pentacles_queen", "pentacles_king",
]);

/** Readonly view for /art-preview to iterate over. */
export function getPaintedCards(characterId: string): string[] {
  const pack = PACKS[characterId as CharacterId];
  return pack ? Array.from(pack) : [];
}

const KAI_ART: ReadonlySet<string> = new Set([
  // empty until Kai rollout
]);

const PACKS: Record<CharacterId, ReadonlySet<string>> = {
  luna: LUNA_ART,
  kai: KAI_ART,
};

/** Does this card have a painted face for this character? */
export function hasCardArt(characterId: string, cardId: string): boolean {
  const pack = PACKS[characterId as CharacterId];
  return pack ? pack.has(cardId) : false;
}

/** URL path for the painted face. Caller should only use this after
 *  hasCardArt() returns true — otherwise 404s will show. */
export function cardArtUrl(characterId: string, cardId: string): string {
  return `/cards/${characterId}/${cardId}.png`;
}
