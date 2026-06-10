"use client";

// Client component for /art-preview. Renders all cards from CARDS in
// lib/tarot.ts (currently 78 — Major Arcana + four Minor suits). Each
// card uses the painted face if its id was scanned from
// public/cards/<pack>/ by the server component — falling back to the
// code-drawn CardFace otherwise.
//
// Workflow for the deck owner:
// 1. Drop a new PNG into public/cards/luna/<card-id>.png
// 2. Refresh this page
// 3. The card flips from code-drawn to painted automatically
// No edits to lib/card-art.ts needed (that static set is only used by
// production surfaces where file-system scans aren't viable).

import Link from "next/link";
import { TarotCard } from "@/components/TarotCard";
import { CARDS, type DrawnCard } from "@/lib/tarot";

type Props = {
  paintedIds: string[];
  artPack: string;
};

export function ArtPreviewClient({ paintedIds, artPack }: Props) {
  const painted = new Set(paintedIds);

  return (
    <main className="min-h-screen w-full flex-1 px-5 py-10 mx-auto max-w-[1400px]">
      <header className="mb-12">
        <p className="font-label text-[10px] text-[var(--color-paper-faint)] tracking-[0.15em] uppercase mb-2">
          art preview · {artPack} deck
        </p>
        <h1
          className="font-display italic text-[var(--color-paper)] mb-3"
          style={{ fontSize: "clamp(1.8rem, 5vw, 2.6rem)" }}
        >
          {painted.size} / {CARDS.length} painted
        </h1>
        <p className="text-[var(--color-paper-dim)] max-w-[64ch]" style={{ lineHeight: 1.65 }}>
          Drop a PNG into{" "}
          <code className="text-[var(--color-paper)]">
            public/cards/{artPack}/&lt;card-id&gt;.png
          </code>{" "}
          and refresh — painted card shows up automatically. No need to edit{" "}
          <code>LUNA_ART</code> in <code>lib/card-art.ts</code> (that's only
          used by production surfaces).
        </p>
        {painted.size > 0 && (
          <p className="text-[var(--color-paper-faint)] text-[0.9rem] mt-4 max-w-[64ch]">
            Painted:{" "}
            <span className="font-mono text-[var(--color-paper-dim)]">
              {[...painted].join(", ")}
            </span>
          </p>
        )}
      </header>

      {/* Full deck in lib/tarot.ts order. Painted ids use PNG, the rest
          still show the code-drawn face as placeholder. */}
      <section className="mb-14">
        <h2 className="font-label text-[11px] text-[var(--color-paper-faint)] tracking-[0.12em] uppercase mb-5">
          All {CARDS.length} cards · deck view
        </h2>
        <div className="flex flex-wrap gap-4">
          {CARDS.map((card) => {
            const drawn: DrawnCard = { card, reversed: false, position: "present" };
            const isPainted = painted.has(card.id);
            return (
              <div
                key={card.id}
                className="flex flex-col items-center gap-1.5"
              >
                <TarotCard
                  drawn={drawn}
                  flipped
                  size="md"
                  artPack={artPack}
                  forceArt={isPainted}
                />
                <span
                  className="font-label text-[9px] tracking-[0.1em] uppercase"
                  style={{
                    color: isPainted
                      ? "var(--color-amber)"
                      : "var(--color-paper-faint)",
                  }}
                >
                  {card.numeral} · {card.id}
                  {isPainted && " ✓"}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="pt-12 mt-8 border-t border-[var(--color-line)]">
        <Link
          href="/"
          className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
        >
          ← home
        </Link>
      </footer>
    </main>
  );
}
