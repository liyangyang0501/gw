"use client";

// Temporary preview surface for reviewing painted tarot art in context.
// Shows the hermit anchor at all three sizes, upright + reversed, and
// alongside code-drawn cards so we can judge whether the painted face
// sits naturally next to the existing look.
//
// Not linked from anywhere. Delete (or rebuild as an admin-only tool)
// once the deck decision is made.

import Link from "next/link";
import { TarotCard } from "@/components/TarotCard";
import { CARDS, type DrawnCard } from "@/lib/tarot";

function findCard(id: string) {
  const card = CARDS.find((c) => c.id === id);
  if (!card) throw new Error(`card not found: ${id}`);
  return card;
}

export default function ArtPreview() {
  const hermit = findCard("hermit");
  const fool = findCard("fool");
  const moon = findCard("moon");

  const hermitUpright: DrawnCard = { card: hermit, reversed: false, position: "present" };
  const hermitReversed: DrawnCard = { card: hermit, reversed: true, position: "present" };
  const foolDraw: DrawnCard = { card: fool, reversed: false, position: "past" };
  const moonDraw: DrawnCard = { card: moon, reversed: false, position: "future" };

  return (
    <main className="min-h-screen px-5 py-10 mx-auto max-w-[1100px]">
      <header className="mb-12">
        <p className="font-label text-[10px] text-[var(--color-paper-faint)] tracking-[0.15em] uppercase mb-2">
          art preview · luna deck
        </p>
        <h1
          className="font-display italic text-[var(--color-paper)] mb-2"
          style={{ fontSize: "clamp(1.8rem, 5vw, 2.6rem)" }}
        >
          Hermit (IX) · anchor
        </h1>
        <p className="text-[var(--color-paper-dim)] max-w-[60ch]" style={{ lineHeight: 1.6 }}>
          First painted card. Compared against code-drawn cards (Fool + Moon) to
          judge visual harmony. Delete this page once the deck direction is locked.
        </p>
      </header>

      <Section title="IX Hermit · three sizes, face up">
        <div className="flex items-end gap-12 flex-wrap">
          <SizeLabel label="sm (96×144)">
            <TarotCard drawn={hermitUpright} flipped size="sm" />
          </SizeLabel>
          <SizeLabel label="md (140×210) · reading page">
            <TarotCard drawn={hermitUpright} flipped size="md" showPositionLabel />
          </SizeLabel>
          <SizeLabel label="lg (200×300) · landing hero">
            <TarotCard drawn={hermitUpright} flipped size="lg" />
          </SizeLabel>
        </div>
      </Section>

      <Section title="IX Hermit · reversed (画不翻转,仅显示 badge)">
        <div className="flex items-end gap-12 flex-wrap">
          <TarotCard drawn={hermitReversed} flipped size="md" showPositionLabel />
        </div>
      </Section>

      <Section title="Mixed spread · painted hermit alongside code-drawn cards">
        <div className="flex items-start gap-5 flex-wrap">
          <TarotCard drawn={foolDraw} flipped size="md" showPositionLabel />
          <TarotCard drawn={hermitUpright} flipped size="md" showPositionLabel />
          <TarotCard drawn={moonDraw} flipped size="md" showPositionLabel />
        </div>
        <p className="mt-6 font-label text-[10px] text-[var(--color-paper-faint)] max-w-[60ch]">
          Fool and Moon still render the code-drawn face (geometric glyph +
          numeral + name). The painted Hermit should feel like it belongs in
          the same deck, not like a different product.
        </p>
      </Section>

      <Section title="Back face (unflipped) — for reference">
        <div className="flex items-end gap-12 flex-wrap">
          <TarotCard drawn={hermitUpright} flipped={false} size="md" />
        </div>
      </Section>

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
      <h2
        className="font-label text-[11px] text-[var(--color-paper-faint)] tracking-[0.12em] uppercase mb-5"
      >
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
