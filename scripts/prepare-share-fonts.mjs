#!/usr/bin/env node
// Decompresses the woff2 subsets shipped by @fontsource into plain TTF so
// Satori (next/og) can consume them at runtime. Satori doesn't support woff2.
//
// Output lives under public/fonts/share/ and is checked into the repo. Run
// this once whenever you upgrade @fontsource/alegreya or @fontsource/noto-serif-sc:
//
//     node scripts/prepare-share-fonts.mjs

import { promises as fs } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import wawoff from "wawoff2";

// pnpm stores real package files under .pnpm/... and symlinks each entry
// from node_modules/<pkg> to the real directory. Reading through the
// symlinked path often fails on macOS' fs.readFile for nested assets, so
// we use Node's module resolver to get the actual on-disk path.
const require = createRequire(import.meta.url);

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "public", "fonts", "share");

// Pre-split woff2 → final TTF. The 400 weights cover our body copy; Satori
// will synthesize other weights/italics from these if needed.
const JOBS = [
  {
    pkg: "@fontsource/alegreya/files/alegreya-latin-400-normal.woff2",
    out: "alegreya-regular.ttf",
  },
  {
    pkg: "@fontsource/alegreya/files/alegreya-latin-400-italic.woff2",
    out: "alegreya-italic.ttf",
  },
  {
    // "chinese-simplified" is the single-file subset covering all Simplified
    // Chinese glyphs (~1.5MB woff2 → ~3-4MB TTF). All other subsets in the
    // package are narrow unicode ranges we'd have to stitch together.
    pkg: "@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-400-normal.woff2",
    out: "noto-serif-sc-regular.ttf",
  },
];

await fs.mkdir(OUT_DIR, { recursive: true });

for (const { pkg, out } of JOBS) {
  const srcPath = require.resolve(pkg);
  const outPath = join(OUT_DIR, out);
  const woff2 = await fs.readFile(srcPath);
  const ttf = await wawoff.decompress(woff2);
  await fs.writeFile(outPath, Buffer.from(ttf));
  const size = (ttf.length / 1024 / 1024).toFixed(2);
  console.log(`✓ ${out}  (${size} MB)`);
}

console.log(`\nFonts written to ${OUT_DIR}`);
