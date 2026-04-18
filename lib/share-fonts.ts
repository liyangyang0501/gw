// Font loading helpers for the share-card image endpoint.
//
// Satori (used by next/og ImageResponse) needs raw TTF/OTF bytes passed
// in — it can't decode WOFF2. We ship the needed fonts as pre-decompressed
// TTFs under public/fonts/share/, generated from @fontsource packages by
// scripts/prepare-share-fonts.mjs. Runtime just reads the file from disk.
//
// Why not fetch from a CDN at runtime?
// - jsdelivr caps files at 20MB and Noto Serif SC's variable TTF is ~25MB
// - raw.githubusercontent.com works but routinely times out from home
//   networks on the 25MB download
// - woff2 from CSS APIs is unusable because Satori doesn't speak woff2
//
// Checking 3.4MB of TTFs into the repo is a fair trade for a reliable,
// zero-cold-start boot.

import { promises as fs } from "node:fs";
import { join } from "node:path";

// process.cwd() is the noctua app root when Next.js serves a route, so
// public/ resolves correctly on both dev and Vercel.
const FONTS_DIR = join(process.cwd(), "public", "fonts", "share");

// Satori (and next/og through it) types `weight` as a literal union —
// 100 | 200 | … | 900, not `number` — so we mirror that here to avoid
// widening and a TS error when Vercel runs the strict production build.
type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;

type FontSpec = {
  name: string;
  file: string;
  style: "normal" | "italic";
  weight: FontWeight;
};

const FONTS = {
  alegreyaRegular: {
    name: "Alegreya",
    file: "alegreya-regular.ttf",
    style: "normal" as const,
    weight: 400,
  },
  alegreyaItalic: {
    name: "Alegreya",
    file: "alegreya-italic.ttf",
    style: "italic" as const,
    weight: 400,
  },
  notoSerifSC: {
    name: "NotoSerifSC",
    file: "noto-serif-sc-regular.ttf",
    style: "normal" as const,
    weight: 400,
  },
} satisfies Record<string, FontSpec>;

// Cache buffers in module scope so a warm Node process only reads from
// disk once per font.
const buffers = new Map<string, Buffer>();

async function loadFont(spec: FontSpec): Promise<Buffer> {
  const cached = buffers.get(spec.file);
  if (cached) return cached;
  const buf = await fs.readFile(join(FONTS_DIR, spec.file));
  buffers.set(spec.file, buf);
  return buf;
}

export type LoadedFont = {
  name: string;
  data: Buffer;
  style: "normal" | "italic";
  weight: FontWeight;
};

/** Load the fonts needed for a share card in the given locale. */
export async function loadShareFonts(locale: "en" | "zh"): Promise<LoadedFont[]> {
  // English: regular + italic Alegreya for body + wordmark.
  // Chinese: adds Noto Serif SC for the quote body. Alegreya italic still
  // loaded because the "noctua" wordmark is rendered in it regardless of
  // the reading's language.
  const picks: FontSpec[] =
    locale === "zh"
      ? [FONTS.notoSerifSC, FONTS.alegreyaItalic]
      : [FONTS.alegreyaRegular, FONTS.alegreyaItalic];

  const loaded = await Promise.all(
    picks.map(async (spec) => ({
      name: spec.name,
      data: await loadFont(spec),
      style: spec.style,
      weight: spec.weight,
    })),
  );
  return loaded;
}
