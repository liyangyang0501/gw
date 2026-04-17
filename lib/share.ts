import type { Locale } from "./i18n";

// Pulls a single quotable line out of Luna's full interpretation for the
// share card. Preference order:
//   1. "Tonight's nudge: …" / "今晚的一点建议：…" — the closing line Luna
//      writes is the most quotable and most brand-defining piece.
//   2. First sentence of the interpretation — a calm fallback if Luna
//      deviated from format.
// We trim the leading label so the card reads like advice, not a mailer.
export function extractShareQuote(
  interpretation: string | null | undefined,
  locale: Locale,
): string {
  if (!interpretation) return "";

  const text = interpretation.trim();

  // Match both English and Chinese nudge labels. Case-insensitive on EN.
  const enNudge = text.match(/tonight['’]s nudge\s*[:：]\s*([^\n]+)/i);
  const zhNudge = text.match(/今晚的一点建议\s*[:：]\s*([^\n]+)/);
  const picked = (locale === "zh" ? zhNudge : enNudge) ?? zhNudge ?? enNudge;
  if (picked?.[1]) {
    return cleanUp(picked[1]);
  }

  // Fallback: first sentence — take up to the first terminal punctuation.
  const firstSentence =
    text.split(/(?<=[.。！!？?])\s+/)[0] ?? text.slice(0, 140);
  return cleanUp(firstSentence);
}

function cleanUp(s: string): string {
  return s
    .replace(/^["“”]+|["“”]+$/g, "") // strip wrapping quotes
    .replace(/\s+/g, " ")
    .trim();
}

// How many chars we're comfortable fitting on the card. Not a hard cutoff —
// the image renderer does its own line wrapping — but we truncate overly
// long fallbacks so the card doesn't become a wall of text.
const MAX_QUOTE_CHARS_EN = 200;
const MAX_QUOTE_CHARS_ZH = 110;

export function fitQuoteForCard(quote: string, locale: Locale): string {
  const max = locale === "zh" ? MAX_QUOTE_CHARS_ZH : MAX_QUOTE_CHARS_EN;
  if (quote.length <= max) return quote;
  // Try to break on the last space/punctuation before the limit.
  const slice = quote.slice(0, max);
  const breakRe = locale === "zh" ? /[，。、；]/g : /[\s,;]/g;
  let lastBreak = -1;
  let match: RegExpExecArray | null;
  while ((match = breakRe.exec(slice)) !== null) {
    lastBreak = match.index;
  }
  const cut = lastBreak > max * 0.6 ? slice.slice(0, lastBreak) : slice;
  return cut.trim() + "…";
}
