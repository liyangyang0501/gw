// Minor curated set of Major Arcana — enough for a believable MVP draw.
// Full 78-card deck can be swapped in later without touching UI.

export type TarotCard = {
  id: string;
  name: string;
  numeral: string;
  // Single geometric/alchemical glyph that stands in for illustration
  // (kept restrained — the card IS typography, not illustration)
  glyph: string;
  keywords: string[];
  reversedKeywords: string[];
};

export const CARDS: TarotCard[] = [
  {
    id: "moon",
    name: "The Moon",
    numeral: "XVIII",
    glyph: "☽",
    keywords: ["intuition", "unconscious", "illusion"],
    reversedKeywords: ["release of fear", "inner clarity", "truth surfacing"],
  },
  {
    id: "star",
    name: "The Star",
    numeral: "XVII",
    glyph: "✦",
    keywords: ["hope", "renewal", "faith"],
    reversedKeywords: ["discouragement", "self-doubt", "lost direction"],
  },
  {
    id: "lovers",
    name: "The Lovers",
    numeral: "VI",
    glyph: "⚭",
    keywords: ["union", "choice", "values aligned"],
    reversedKeywords: ["misalignment", "inner conflict", "avoidance"],
  },
  {
    id: "hermit",
    name: "The Hermit",
    numeral: "IX",
    glyph: "☿",
    keywords: ["solitude", "inner guidance", "reflection"],
    reversedKeywords: ["isolation", "withdrawal", "returning to the world"],
  },
  {
    id: "tower",
    name: "The Tower",
    numeral: "XVI",
    glyph: "⚡",
    keywords: ["sudden change", "revelation", "awakening"],
    reversedKeywords: ["fear of change", "averted disaster", "slow unraveling"],
  },
  {
    id: "wheel",
    name: "Wheel of Fortune",
    numeral: "X",
    glyph: "☼",
    keywords: ["cycles", "turning point", "momentum"],
    reversedKeywords: ["resistance", "delay", "breaking a pattern"],
  },
  {
    id: "hanged",
    name: "The Hanged Man",
    numeral: "XII",
    glyph: "⟐",
    keywords: ["suspension", "new perspective", "surrender"],
    reversedKeywords: ["stalling", "indecision", "martyrdom"],
  },
  {
    id: "empress",
    name: "The Empress",
    numeral: "III",
    glyph: "♀",
    keywords: ["nurturing", "creativity", "abundance"],
    reversedKeywords: ["creative block", "dependency", "neglected self"],
  },
  {
    id: "death",
    name: "Death",
    numeral: "XIII",
    glyph: "☗",
    keywords: ["ending", "transition", "transformation"],
    reversedKeywords: ["resistance", "stagnation", "slow letting go"],
  },
  {
    id: "world",
    name: "The World",
    numeral: "XXI",
    glyph: "⊕",
    keywords: ["completion", "integration", "arrival"],
    reversedKeywords: ["near-finished", "lingering loose end", "almost there"],
  },
];

export type DrawnCard = {
  card: TarotCard;
  reversed: boolean;
  position: "past" | "present" | "future";
};

// Deterministic-ish "random" draw. 30% chance reversed, no duplicates.
export function drawThree(): DrawnCard[] {
  const shuffled = [...CARDS].sort(() => Math.random() - 0.5);
  const positions: DrawnCard["position"][] = ["past", "present", "future"];
  return shuffled.slice(0, 3).map((card, i) => ({
    card,
    reversed: Math.random() < 0.3,
    position: positions[i],
  }));
}

// Luna's voice — hand-written archetypal responses keyed loosely to
// the cards drawn. For MVP, we pick the most dramatic card from the
// spread and anchor the reading around it. Real API call replaces this later.
export function lunaResponse(question: string, spread: DrawnCard[]): string {
  const anchor = spread[1]; // center card — the "present" — carries the weight
  const anchorName = anchor.card.name;
  const anchorState = anchor.reversed ? "reversed" : "upright";
  const anchorKey = anchor.reversed
    ? anchor.card.reversedKeywords[0]
    : anchor.card.keywords[0];

  const pastName = spread[0].card.name;
  const futureName = spread[2].card.name;

  // Hand-crafted warm, honest voice — not generic oracle-speak
  return [
    `${anchorName} sits at the center of what you brought tonight, ${anchorState}. That's a card about ${anchorKey} — and reading your question, it feels less like a forecast and more like a mirror.`,
    ``,
    `${pastName} behind you: the shape of what you're carrying in. Not a wound exactly, but a pattern. You know this one.`,
    ``,
    `${futureName} ahead: not a promise. A direction the ground is already tilting toward, whether you step into it or not.`,
    ``,
    `Here's what I want you to notice — you didn't ask me what to do. You asked to be heard. The cards are mostly confirming what you already suspect. The part you're avoiding is small; the part you're ready for is bigger.`,
    ``,
    `Tonight's nudge: write down the one sentence you're most afraid to say out loud about this. Don't share it. Just let it exist on a page. That's enough for now.`,
  ].join("\n");
}
