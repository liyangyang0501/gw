// Full 22-card Major Arcana (0 through XXI). Minor Arcana (56 additional cards)
// can be dropped into CARDS later without any UI changes.

export type TarotCard = {
  id: string;
  name: string;
  nameZh: string;
  numeral: string;
  // Single geometric/alchemical glyph that stands in for illustration
  // (kept restrained — the card IS typography, not illustration)
  glyph: string;
  keywords: string[];
  reversedKeywords: string[];
  keywordsZh: string[];
  reversedKeywordsZh: string[];
};

import type { Locale } from "./i18n";

export function cardName(card: TarotCard, locale: Locale): string {
  return locale === "zh" ? card.nameZh : card.name;
}

export function cardKeywords(
  card: TarotCard,
  reversed: boolean,
  locale: Locale,
): string[] {
  if (locale === "zh") {
    return reversed ? card.reversedKeywordsZh : card.keywordsZh;
  }
  return reversed ? card.reversedKeywords : card.keywords;
}

export const CARDS: TarotCard[] = [
  {
    id: "fool",
    name: "The Fool",
    nameZh: "愚者",
    numeral: "0",
    glyph: "✧",
    keywords: ["new beginnings", "innocence", "leap of faith"],
    reversedKeywords: ["recklessness", "naive risk", "fear of starting"],
    keywordsZh: ["新的开始", "纯真", "信任地跃出"],
    reversedKeywordsZh: ["鲁莽", "幼稚的冒险", "不敢起步"],
  },
  {
    id: "magician",
    name: "The Magician",
    nameZh: "魔术师",
    numeral: "I",
    glyph: "∞",
    keywords: ["manifestation", "focus", "resourceful action"],
    reversedKeywords: ["unused talent", "misdirection", "manipulation"],
    keywordsZh: ["把念头落地", "专注", "会用手边的东西"],
    reversedKeywordsZh: ["才华闲着", "跑偏", "操纵"],
  },
  {
    id: "high_priestess",
    name: "The High Priestess",
    nameZh: "女祭司",
    numeral: "II",
    glyph: "☾",
    keywords: ["intuition", "inner voice", "knowing without proof"],
    reversedKeywords: ["noise", "ignored knowing", "disconnection"],
    keywordsZh: ["直觉", "内心的声音", "不用证据就知道"],
    reversedKeywordsZh: ["杂音", "压住心里的话", "和自己失联"],
  },
  {
    id: "empress",
    name: "The Empress",
    nameZh: "皇后",
    numeral: "III",
    glyph: "♀",
    keywords: ["nurturing", "creativity", "abundance"],
    reversedKeywords: ["creative block", "dependency", "neglected self"],
    keywordsZh: ["滋养", "创造", "丰盛"],
    reversedKeywordsZh: ["创造力堵塞", "依赖", "忽视自己"],
  },
  {
    id: "emperor",
    name: "The Emperor",
    nameZh: "皇帝",
    numeral: "IV",
    glyph: "♈",
    keywords: ["structure", "authority", "protective boundaries"],
    reversedKeywords: ["rigidity", "domineering", "control issues"],
    keywordsZh: ["秩序", "掌控", "保护性的边界"],
    reversedKeywordsZh: ["僵硬", "高压", "控制欲过重"],
  },
  {
    id: "hierophant",
    name: "The Hierophant",
    nameZh: "教皇",
    numeral: "V",
    glyph: "♃",
    keywords: ["tradition", "mentorship", "belonging"],
    reversedKeywords: ["dogma", "rebellion", "needing your own rules"],
    keywordsZh: ["传统", "师承", "归属"],
    reversedKeywordsZh: ["教条", "反叛", "需要自己的规矩"],
  },
  {
    id: "lovers",
    name: "The Lovers",
    nameZh: "恋人",
    numeral: "VI",
    glyph: "⚭",
    keywords: ["union", "choice", "values aligned"],
    reversedKeywords: ["misalignment", "inner conflict", "avoidance"],
    keywordsZh: ["联结", "选择", "价值一致"],
    reversedKeywordsZh: ["错位", "内在冲突", "回避"],
  },
  {
    id: "chariot",
    name: "The Chariot",
    nameZh: "战车",
    numeral: "VII",
    glyph: "♋",
    keywords: ["willpower", "momentum", "directed drive"],
    reversedKeywords: ["scattered force", "stalled", "self-sabotage"],
    keywordsZh: ["意志", "势头", "不偏离方向"],
    reversedKeywordsZh: ["力气散了", "停滞", "自己拖自己"],
  },
  {
    id: "strength",
    name: "Strength",
    nameZh: "力量",
    numeral: "VIII",
    glyph: "♌",
    keywords: ["inner strength", "patience", "courage through softness"],
    reversedKeywords: ["self-doubt", "compulsion", "force over care"],
    keywordsZh: ["内在的力量", "耐心", "柔软里的勇气"],
    reversedKeywordsZh: ["自我怀疑", "强迫", "蛮力替代温柔"],
  },
  {
    id: "hermit",
    name: "The Hermit",
    nameZh: "隐士",
    numeral: "IX",
    glyph: "☿",
    keywords: ["solitude", "inner guidance", "reflection"],
    reversedKeywords: ["isolation", "withdrawal", "returning to the world"],
    keywordsZh: ["独处", "内在指引", "自省"],
    reversedKeywordsZh: ["孤立", "退缩", "回到人群"],
  },
  {
    id: "wheel",
    name: "Wheel of Fortune",
    nameZh: "命运之轮",
    numeral: "X",
    glyph: "☼",
    keywords: ["cycles", "turning point", "momentum"],
    reversedKeywords: ["resistance", "delay", "breaking a pattern"],
    keywordsZh: ["循环", "转折", "势头"],
    reversedKeywordsZh: ["抗拒", "延迟", "打破旧模式"],
  },
  {
    id: "justice",
    name: "Justice",
    nameZh: "正义",
    numeral: "XI",
    glyph: "⚖",
    keywords: ["fairness", "accountability", "truth"],
    reversedKeywords: ["bias", "avoided reckoning", "unfairness"],
    keywordsZh: ["公正", "承担后果", "真相"],
    reversedKeywordsZh: ["偏见", "逃避结算", "不公"],
  },
  {
    id: "hanged",
    name: "The Hanged Man",
    nameZh: "倒吊人",
    numeral: "XII",
    glyph: "⟐",
    keywords: ["suspension", "new perspective", "surrender"],
    reversedKeywords: ["stalling", "indecision", "martyrdom"],
    keywordsZh: ["暂停", "换个视角", "臣服"],
    reversedKeywordsZh: ["拖延", "犹豫不决", "过度牺牲"],
  },
  {
    id: "death",
    name: "Death",
    nameZh: "死神",
    numeral: "XIII",
    glyph: "☗",
    keywords: ["ending", "transition", "transformation"],
    reversedKeywords: ["resistance", "stagnation", "slow letting go"],
    keywordsZh: ["结束", "过渡", "蜕变"],
    reversedKeywordsZh: ["抗拒", "停滞", "缓慢放手"],
  },
  {
    id: "temperance",
    name: "Temperance",
    nameZh: "节制",
    numeral: "XIV",
    glyph: "♐",
    keywords: ["balance", "patience", "mixing extremes gently"],
    reversedKeywords: ["imbalance", "impatience", "going to extremes"],
    keywordsZh: ["平衡", "耐心", "把极端温柔地调和"],
    reversedKeywordsZh: ["失衡", "急躁", "走极端"],
  },
  {
    id: "devil",
    name: "The Devil",
    nameZh: "恶魔",
    numeral: "XV",
    glyph: "♑",
    keywords: ["attachment", "the thing you can't quit", "shadow"],
    reversedKeywords: ["breaking free", "naming the chain", "releasing"],
    keywordsZh: ["执念", "戒不掉的那样东西", "阴影面"],
    reversedKeywordsZh: ["挣脱", "看见那根链子", "放下"],
  },
  {
    id: "tower",
    name: "The Tower",
    nameZh: "高塔",
    numeral: "XVI",
    glyph: "⚡",
    keywords: ["sudden change", "revelation", "awakening"],
    reversedKeywords: ["fear of change", "averted disaster", "slow unraveling"],
    keywordsZh: ["突变", "启示", "觉醒"],
    reversedKeywordsZh: ["惧变", "暂避劫难", "缓慢松动"],
  },
  {
    id: "star",
    name: "The Star",
    nameZh: "星星",
    numeral: "XVII",
    glyph: "✦",
    keywords: ["hope", "renewal", "faith"],
    reversedKeywords: ["discouragement", "self-doubt", "lost direction"],
    keywordsZh: ["希望", "更新", "信任"],
    reversedKeywordsZh: ["气馁", "自我怀疑", "方向模糊"],
  },
  {
    id: "moon",
    name: "The Moon",
    nameZh: "月亮",
    numeral: "XVIII",
    glyph: "☽",
    keywords: ["intuition", "unconscious", "illusion"],
    reversedKeywords: ["release of fear", "inner clarity", "truth surfacing"],
    keywordsZh: ["直觉", "潜意识", "迷雾"],
    reversedKeywordsZh: ["放下恐惧", "内心澄明", "真相浮现"],
  },
  {
    id: "sun",
    name: "The Sun",
    nameZh: "太阳",
    numeral: "XIX",
    glyph: "☉",
    keywords: ["clarity", "warmth", "honest joy"],
    reversedKeywords: ["dimmed", "delayed confidence", "false smile"],
    keywordsZh: ["清澈", "温暖", "诚实的喜悦"],
    reversedKeywordsZh: ["光被盖住", "信心来得慢", "假笑"],
  },
  {
    id: "judgement",
    name: "Judgement",
    nameZh: "审判",
    numeral: "XX",
    glyph: "♇",
    keywords: ["awakening", "reckoning", "a clear call"],
    reversedKeywords: ["self-doubt", "avoiding the call", "harsh self-judgment"],
    keywordsZh: ["觉醒", "与自己和解", "一声清楚的召唤"],
    reversedKeywordsZh: ["自我怀疑", "躲开那个召唤", "苛责自己"],
  },
  {
    id: "world",
    name: "The World",
    nameZh: "世界",
    numeral: "XXI",
    glyph: "⊕",
    keywords: ["completion", "integration", "arrival"],
    reversedKeywords: ["near-finished", "lingering loose end", "almost there"],
    keywordsZh: ["圆满", "整合", "抵达"],
    reversedKeywordsZh: ["即将完成", "遗留线头", "就差一点"],
  },
];

export type DrawnCard = {
  card: TarotCard;
  reversed: boolean;
  position: "past" | "present" | "future";
};

// Random draw. 30% chance reversed, no duplicates.
export function drawThree(): DrawnCard[] {
  const shuffled = [...CARDS].sort(() => Math.random() - 0.5);
  const positions: DrawnCard["position"][] = ["past", "present", "future"];
  return shuffled.slice(0, 3).map((card, i) => ({
    card,
    reversed: Math.random() < 0.3,
    position: positions[i],
  }));
}

// Luna's voice — fallback used only if the API is unreachable.
export function lunaResponse(question: string, spread: DrawnCard[]): string {
  const anchor = spread[1];
  const anchorName = anchor.card.name;
  const anchorState = anchor.reversed ? "reversed" : "upright";
  const anchorKey = anchor.reversed
    ? anchor.card.reversedKeywords[0]
    : anchor.card.keywords[0];

  const pastName = spread[0].card.name;
  const futureName = spread[2].card.name;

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
