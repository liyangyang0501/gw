import type { Locale } from "@/lib/i18n";

// Marker prose appended by /api/reading when the model hits max_tokens
// mid-thought. Living in one place so:
//   · /api/reading appends it (the source),
//   · the client detects it (to show a "let Luna keep going" button),
//   · /api/reading/continue strips it before re-feeding the prior
//     interpretation back to the model — Luna shouldn't see her own
//     pause note as if it were part of what she actually said.
export const TRUNCATION_NOTE: Record<Locale, string> = {
  zh: "……\n\n（话有点长，露娜先停在这里。想接着听就跟她说。）",
  en: "…\n\n(Luna paused — there was more she wanted to say. Ask her to continue if you'd like to hear it.)",
};

// Match either locale's note when it sits at the very end of a stream.
// Guarded with $ + multiline-friendly trailing whitespace because the
// finalizer might tack on stray newlines.
const TRUNCATION_PATTERNS: RegExp[] = [
  /\u2026{2,}\s*\n+\s*（话有点长，露娜先停在这里[^）]*）\s*$/u,
  /\u2026\s*\n+\s*\(Luna paused[^)]*\)\s*$/u,
];

export function isTruncated(text: string): boolean {
  return TRUNCATION_PATTERNS.some((p) => p.test(text));
}

export function stripTruncationNote(text: string): string {
  for (const p of TRUNCATION_PATTERNS) {
    if (p.test(text)) return text.replace(p, "").trimEnd();
  }
  return text;
}
