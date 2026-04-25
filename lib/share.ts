import type { Locale } from "./i18n";
import { stripTruncationNote } from "./reading/truncation";

// Pulls a quotable opener out of Luna's full interpretation for the share
// card. Strategy:
//   1. Strip the soft "Luna paused" note in case the reading was truncated
//      — quoting that line on a share card would be embarrassing.
//   2. Honor the legacy "Tonight's nudge: …" / "今晚的一点建议：…" closing
//      label if Luna wrote one. Older readings still have these.
//   3. Otherwise, build the quote from the first 1–2 full sentences. Stops
//      as soon as we've gathered a comfortable length, so the card never
//      becomes a wall of text. Critically, the splitter no longer requires
//      whitespace after the terminal punctuation — Chinese prose runs
//      sentences together with 。 and 0 spaces, so the previous
//      `(?<=[.。!?])\s+` regex matched nothing and silently fell through
//      to a hard 140-char slice.
export function extractShareQuote(
  interpretation: string | null | undefined,
  locale: Locale,
): string {
  if (!interpretation) return "";

  const text = stripTruncationNote(interpretation).trim();
  if (!text) return "";

  // Legacy nudge-line preference (kept for older readings that still close
  // with that label).
  const enNudge = text.match(/tonight['’]s nudge\s*[:：]\s*([^\n]+)/i);
  const zhNudge = text.match(/今晚的一点建议\s*[:：]\s*([^\n]+)/);
  const picked = (locale === "zh" ? zhNudge : enNudge) ?? zhNudge ?? enNudge;
  if (picked?.[1]) {
    return cleanUp(picked[1]);
  }

  // Default: gather first sentences up to a comfortable length.
  const target = locale === "zh" ? 90 : 160;
  // Split *after* terminal punctuation, no whitespace required. Works for
  // both ZH ("…松掉吧。星星正位…") and EN ("…be honest. The Tower…").
  const sentences = text
    .split(/(?<=[。！？\.!?])/g)
    .map((s) => s.trim())
    .filter(Boolean);

  let acc = "";
  for (const s of sentences) {
    const next = acc ? `${acc}${locale === "zh" ? "" : " "}${s}` : s;
    if (next.length > target && acc) break;
    acc = next;
    if (acc.length >= target * 0.6) break;
  }
  return cleanUp(acc || text.slice(0, target));
}

function cleanUp(s: string): string {
  return s
    .replace(/^["“”]+|["“”]+$/g, "") // strip wrapping quotes
    .replace(/\s+/g, " ")
    .trim();
}

// Hard ceiling so a runaway opener can't overflow the card.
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
