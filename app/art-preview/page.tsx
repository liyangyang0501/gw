// Server component. Scans public/cards/luna/ at request time so that
// dropping a new PNG into that directory and refreshing this page is
// enough to see it rendered — no need to edit lib/card-art.ts.
//
// The client component receives the list of painted card ids and
// renders all 22 Major Arcana, using the painted face for ids in the
// set and the code-drawn CardFace for the rest.

import { readdir } from "node:fs/promises";
import path from "node:path";
import { ArtPreviewClient } from "./client";

const ART_PACK = "luna";

export const dynamic = "force-dynamic";

async function scanPaintedIds(pack: string): Promise<string[]> {
  const dir = path.join(process.cwd(), "public", "cards", pack);
  try {
    const files = await readdir(dir);
    return files
      .filter((f) => f.toLowerCase().endsWith(".png"))
      .map((f) => f.replace(/\.png$/i, ""));
  } catch {
    return [];
  }
}

export default async function ArtPreview() {
  const paintedIds = await scanPaintedIds(ART_PACK);
  return <ArtPreviewClient paintedIds={paintedIds} artPack={ART_PACK} />;
}
