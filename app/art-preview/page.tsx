"use client";

// Temporary preview surface for reviewing painted tarot art as the deck
// lands card by card. Self-updates: iterates over LUNA_ART in lib/card-art.ts,
// so adding a card-id there makes it show up here automatically.
//
// Not linked from anywhere. Delete (or rebuild as an admin-only tool)
// once the deck is fully painted.

import Link from "next/link";
import { TarotCard } from "@/components/TarotCard";
import { CARDS, type DrawnCard, type TarotCard as TarotCardType } from "@/lib/tarot";
import { getPaintedCards } from "@/lib/card-art";

const ART_PACK = "luna";

function findCard(id: string): TarotCardType {
  const card = CARDS.find((c) => c.id === id);
  if (!card) throw new Error(`card not found: ${id}`);
  return card;
}

export default function ArtPreview() {
  const paintedIds = getPaintedCards(ART_PACK);
  const paintedCards = paintedIds.map(findCard);

  // For the side-by-side deck lineup, build DrawnCard wrappers.
  const lineup: DrawnCard[] = paintedCards.map((card) => ({
    card,
    reversed: false,
    position: "present",
  }));

  // Mixed spread: show how a painted card sits alongside code-drawn cards
  // (any Major not yet in LUNA_ART). Pick two that are very much NOT
  // in the painted set yet to make the comparison vivid.
  const moonDrawn: DrawnCard = { card: findCard("moon"), reversed: false, position: "future" };
  const starDrawn: DrawnCard = { card: findCard("star"), reversed: false, position: "past" };
  const firstPaintedDrawn: DrawnCard | null = paintedCards[0]
    ? { card: paintedCards[0], reversed: false, position: "present" }
    : null;

  return (
    <main className="min-h-screen px-5 py-10 mx-auto max-w-[1200px]">
      <header className="mb-12">
        <p className="font-label text-[10px] text-[var(--color-paper-faint)] tracking-[0.15em] uppercase mb-2">
          art preview · luna deck
        </p>
        <h1
          className="font-display italic text-[var(--color-paper)] mb-2"
          style={{ fontSize: "clamp(1.8rem, 5vw, 2.6rem)" }}
        >
          {paintedIds.length} / 22 painted
        </h1>
        <p className="text-[var(--color-paper-dim)] max-w-[60ch]" style={{ lineHeight: 1.6 }}>
          Painted cards so far:{" "}
          <span className="font-mono text-[var(--color-paper)]">
            {paintedIds.join(", ") || "(none)"}
          </span>
          . Add a card-id to <code>LUNA_ART</code> in{" "}
          <code>lib/card-art.ts</code> to register a new painting; this page
          picks it up automatically.
        </p>
      </header>

      {/* Lineup: all painted cards side by side at md size */}
      <Section title="Painted lineup (md size) — deck cohesion check">
        {lineup.length === 0 ? (
          <p className="text-[var(--color-paper-faint)]">
            No painted cards yet. Drop a PNG into <code>public/cards/luna/</code>
            and add the id to <code>LUNA_ART</code>.
          </p>
        ) : (
          <div className="flex items-end gap-5 flex-wrap">
            {lineup.map((d) => (
              <TarotCard
                key={d.card.id}
                drawn={d}
                flipped
                size="md"
                showPositionLabel={false}
              />
            ))}
          </div>
        )}
        <p className="mt-6 font-label text-[10px] text-[var(--color-paper-faint)] max-w-[60ch]">
          Scan this row whenever a new card lands. Any card that looks like
          a different artist painted it is drifting and needs a re-roll.
        </p>
      </Section>

      {/* Per-card detail: each painted card at three sizes + reversed */}
      {paintedCards.map((card) => {
        const drawn: DrawnCard = { card, reversed: false, position: "present" };
        const reversedDrawn: DrawnCard = { card, reversed: true, position: "present" };
        return (
          <Section
            key={card.id}
            title={`${card.numeral} · ${card.name} · three sizes + reversed`}
          >
            <div className="flex items-end gap-10 flex-wrap">
              <SizeLabel label="sm">
                <TarotCard drawn={drawn} flipped size="sm" />
              </SizeLabel>
              <SizeLabel label="md">
                <TarotCard drawn={drawn} flipped size="md" />
              </SizeLabel>
              <SizeLabel label="lg">
                <TarotCard drawn={drawn} flipped size="lg" />
              </SizeLabel>
              <SizeLabel label="md · reversed">
                <TarotCard drawn={reversedDrawn} flipped size="md" showPositionLabel />
              </SizeLabel>
            </div>
          </Section>
        );
      })}

      {/* Mixed spread: painted card alongside code-drawn ones */}
      {firstPaintedDrawn && (
        <Section title="Mixed spread · painted + code-drawn">
          <div className="flex items-start gap-5 flex-wrap">
            <TarotCard drawn={starDrawn} flipped size="md" showPositionLabel />
            <TarotCard drawn={firstPaintedDrawn} flipped size="md" showPositionLabel />
            <TarotCard drawn={moonDrawn} flipped size="md" showPositionLabel />
          </div>
          <p className="mt-6 font-label text-[10px] text-[var(--color-paper-faint)] max-w-[60ch]">
            Star and Moon still render the code-drawn face. The visual gap
            shrinks with every new painting — this section is less useful
            as the deck fills in.
          </p>
        </Section>
      )}

      <footer className="pt-12 mt-12 border-t border-[var(--color-line)]">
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-14">
      <h2 className="font-label text-[11px] text-[var(--color-paper-faint)] tracking-[0.12em] uppercase mb-5">
        {title}
      </h2>
      {children}
    </section>
  );
}

function SizeLabel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2">
      {children}
      <span className="font-label text-[9px] text-[var(--color-paper-faint)] tracking-[0.1em] uppercase">
        {label}
      </span>
    </div>
  );
}
