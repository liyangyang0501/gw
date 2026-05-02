"use client";

// Inside the shop — two reader stations side by side.
//
// Noctua is a small late-night tarot shop; Luna and Kai are two readers who
// work in it. The previous tabs UI made them feel like alternate views of
// the same product. This layout keeps them on screen together so the
// "shop with two seats" framing reads at a glance:
//
//   - Luna's lamp is lit (with a slow flicker), her seat is taken (her
//     portrait is up), and her CTA is the primary action of the page.
//   - Kai's lamp is dark, his seat is empty (silhouette of an empty chair),
//     his CTA is a ghost button labelled "soon".
//
// On scroll-into-view the two columns stagger in: header → Luna →
// Kai → house note. Each column reveals its lamp first (the room
// "lighting up"), then its content from top to bottom.
//
// Mobile stacks vertically with Luna on top — same hierarchy, no compromise.

import Link from "next/link";
import Image from "next/image";
import { motion, type Variants } from "motion/react";
import { useLocale } from "./LocaleProvider";
import { track } from "@/lib/analytics";

const LUNA_PORTRAIT_SRC = "/readers/luna.jpg";

// ─── motion ───────────────────────────────────────────────────────────────

const SECTION_HEADER: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown:  { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

// Station container: faint upward fade with a stagger that runs through
// the children below (lamp → label → name → tagline → portrait → bio → CTA).
const STATION: Variants = {
  hidden: { opacity: 0, y: 20 },
  shown:  {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      when: "beforeChildren",
      staggerChildren: 0.08,
    },
  },
};

// Individual element fade-up. The lamp uses a separate, slightly faster
// scale-in so it reads as "the lamp turned on" rather than "the lamp slid up".
const STATION_ITEM: Variants = {
  hidden: { opacity: 0, y: 10 },
  shown:  { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const LAMP_VARIANTS: Variants = {
  hidden: { opacity: 0, scale: 0.6 },
  shown:  {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

// Once-only viewport gate, fires when the section is ~10% into view.
const SECTION_VP = { once: false, margin: "0px 0px -10% 0px" };

// ─── component ────────────────────────────────────────────────────────────

export function ReadersSection() {
  const { t } = useLocale();

  return (
    <section className="px-5 py-16 mx-auto max-w-[1180px]">
      {/* Section header — "Inside the shop · Tonight's readers".
          Mirrors the hairline-rule pattern used by the daily-card section
          below it so the page has a single language for "this is a chapter
          divider, not a hero". */}
      <motion.div
        initial="hidden"
        whileInView="shown"
        viewport={SECTION_VP}
        variants={SECTION_HEADER}
      >
        <div className="flex items-center gap-4 mb-3">
          <div
            className="h-[1px] w-10"
            style={{ background: "var(--color-line)" }}
            aria-hidden
          />
          <p className="font-label text-[10px] text-[var(--color-paper-faint)]">
            {t("readers.section.label")}
          </p>
        </div>

        <h2
          className="font-display italic text-[var(--color-paper)] mb-12 md:mb-14"
          style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)" }}
        >
          {t("readers.section.heading")}
        </h2>
      </motion.div>

      {/* Two stations. Grid keeps them perfectly mirrored on desktop;
          on mobile they stack vertically with a faint divider rule. */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-0 relative">
        {/* hairline between the two stations on desktop — the wall of
            the shop. Has a faint amber star in the middle so the wall
            reads like an internal partition with a finishing touch,
            not just an empty rule. */}
        <div
          aria-hidden
          className="hidden md:flex absolute top-[5%] bottom-[5%] left-1/2 -translate-x-1/2 w-px flex-col items-center justify-center"
        >
          <div
            className="flex-1 w-px"
            style={{
              background:
                "linear-gradient(to bottom, transparent, var(--color-line) 40%, var(--color-line) 60%, transparent)",
            }}
          />
          <span
            className="font-display text-[12px] my-3"
            style={{ color: "var(--color-amber)", opacity: 0.55 }}
          >
            ✦
          </span>
          <div
            className="flex-1 w-px"
            style={{
              background:
                "linear-gradient(to bottom, transparent, var(--color-line) 40%, var(--color-line) 60%, transparent)",
            }}
          />
        </div>

        <LunaStation onSit={() => track("reader_drawer_opened", { reader: "luna" })} />
        <KaiStation />
      </div>

      {/* House note — small reassurance under both stations */}
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={SECTION_VP}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="font-label text-[10px] text-[var(--color-paper-faint)] text-center mt-12 md:mt-16"
      >
        {t("readers.house_note")}
      </motion.p>
    </section>
  );
}

/* ─────────────────────────── Luna's station ────────────────────────── */

function LunaStation({ onSit }: { onSit: () => void }) {
  const { t } = useLocale();
  return (
    <motion.article
      initial="hidden"
      whileInView="shown"
      viewport={SECTION_VP}
      variants={STATION}
      className="relative flex flex-col items-center text-center px-4 md:px-10 pt-12 md:pt-14 pb-2"
    >
      {/* The lit lamp's wash — radial glow from above falls on Luna's table.
          Sits behind everything in this column. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[55%] -z-10 pointer-events-none lamp-wash-lit"
        style={{
          background:
            "radial-gradient(ellipse 70% 90% at 50% 0%, oklch(74% 0.14 72 / 0.18) 0%, transparent 70%)",
        }}
      />

      <motion.div variants={LAMP_VARIANTS}>
        <Lamp lit />
      </motion.div>

      <motion.p
        variants={STATION_ITEM}
        className="font-label text-[10px] text-[var(--color-paper-faint)] flex items-center gap-2 mb-4"
      >
        <span
          aria-hidden
          className="inline-block w-[5px] h-[5px] rounded-full lamp-pulse"
          style={{
            background: "var(--color-amber)",
            boxShadow: "0 0 8px var(--color-amber)",
          }}
        />
        {t("readers.luna.status")}
      </motion.p>

      <motion.h3
        variants={STATION_ITEM}
        className="font-display italic text-[var(--color-paper)] leading-[0.95] tracking-[-0.02em]"
        style={{ fontSize: "clamp(2.4rem, 6vw, 3.4rem)" }}
      >
        {t("readers.luna.name")}
      </motion.h3>

      <motion.p
        variants={STATION_ITEM}
        className="font-display italic text-[var(--color-amber)] mt-2 mb-7"
        style={{ fontSize: "clamp(0.95rem, 1.2vw, 1.05rem)" }}
      >
        {t("readers.luna.tagline")}
      </motion.p>

      {/* Portrait — real photo at /readers/luna.jpg.
          The amber outline reads as the warm rim-light of the lamp above. */}
      <motion.div
        variants={STATION_ITEM}
        className="relative rounded-[3px] overflow-hidden mb-5"
        style={{
          width: "min(280px, 80%)",
          aspectRatio: "4 / 5",
          border: "1px solid var(--color-line)",
          boxShadow:
            "0 0 0 1px oklch(74% 0.14 72 / 0.08), 0 24px 48px -16px oklch(0% 0 0 / 0.5)",
        }}
      >
        <Image
          src={LUNA_PORTRAIT_SRC}
          alt={t("readers.luna.name")}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 80vw, 280px"
          priority={false}
        />
      </motion.div>

      {/* Desk objects — the four things her bio names (cat Fowl, books,
          tarot deck, oil lamp), drawn as small painted-icon glyphs on a
          thin baseline. Decorative; the strip reads as "things on the
          table," not navigation. */}
      <motion.div
        variants={STATION_ITEM}
        aria-hidden
        className="relative flex items-end justify-center gap-5 h-9 mb-6"
        style={{ color: "var(--color-paper-faint)" }}
      >
        <span
          className="absolute left-0 right-0 bottom-0 h-px"
          style={{
            background:
              "linear-gradient(to right, transparent, var(--color-line), transparent)",
          }}
        />
        {/* Fowl, the cat — minimal silhouette */}
        <svg width="22" height="14" viewBox="0 0 22 14" fill="currentColor">
          <path d="M0 13 C0 7 2 4 5 3 L6 0 L7 3 L10 0 L11 3 C16 4 22 6 22 13 Z" />
        </svg>
        {/* Stacked books */}
        <svg
          width="18"
          height="14"
          viewBox="0 0 18 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <rect x="1.5" y="3" width="14" height="3.5" />
          <rect x="0.5" y="6.5" width="16" height="3.5" />
          <rect x="2.5" y="10" width="13" height="3" />
        </svg>
        {/* Tarot deck — two stacked cards with a small star on the top one */}
        <svg
          width="14"
          height="20"
          viewBox="0 0 14 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <rect x="1" y="1" width="9" height="14" />
          <rect x="3" y="3" width="9" height="14" />
          <path
            d="M5.5 7 L6 10 L9 10.5 L6 11 L5.5 14 L5 11 L2 10.5 L5 10 Z"
            fill="currentColor"
            stroke="none"
            opacity="0.6"
          />
        </svg>
        {/* Oil lamp — flame above a small base */}
        <svg
          width="10"
          height="20"
          viewBox="0 0 10 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <path
            d="M5 2 C2 7 2 12 5 14 C8 12 8 7 5 2 Z"
            fill="currentColor"
            opacity="0.4"
          />
          <line x1="3" y1="14" x2="7" y2="14" />
          <rect x="3.5" y="14" width="3" height="5" />
        </svg>
      </motion.div>

      <motion.p
        variants={STATION_ITEM}
        className="text-[var(--color-paper-dim)] mb-8 letter-body"
        style={{ fontSize: "0.98rem", lineHeight: 1.7, maxWidth: "38ch" }}
      >
        {t("readers.luna.bio")}
      </motion.p>

      <motion.div variants={STATION_ITEM}>
        <Link href="/reading/new" className="btn-ink" onClick={onSit}>
          {t("readers.luna.cta")} <span aria-hidden>→</span>
        </Link>
      </motion.div>
    </motion.article>
  );
}

/* ─────────────────────────── Kai's station ─────────────────────────── */

function KaiStation() {
  const { t } = useLocale();
  return (
    <motion.article
      initial="hidden"
      whileInView="shown"
      viewport={SECTION_VP}
      variants={STATION}
      transition={{ delay: 0.15 }}
      className="relative flex flex-col items-center text-center px-4 md:px-10 pt-12 md:pt-14 pb-2"
    >
      {/* No lamp glow on this column — the lamp is unlit. A faint cool
          wash hints the seat hasn't been turned on for the night yet. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[55%] -z-10 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 90% at 50% 0%, oklch(30% 0.012 55 / 0.25) 0%, transparent 70%)",
        }}
      />

      <motion.div variants={LAMP_VARIANTS}>
        <Lamp lit={false} />
      </motion.div>

      <motion.p
        variants={STATION_ITEM}
        className="font-label text-[10px] text-[var(--color-paper-faint)] flex items-center gap-2 mb-4 opacity-70"
      >
        <span
          aria-hidden
          className="inline-block w-[5px] h-[5px] rounded-full"
          style={{ background: "var(--color-line)" }}
        />
        {t("readers.kai.status")}
      </motion.p>

      <motion.h3
        variants={STATION_ITEM}
        className="font-display italic leading-[0.95] tracking-[-0.02em] text-[var(--color-paper-dim)] opacity-75"
        style={{ fontSize: "clamp(2.4rem, 6vw, 3.4rem)" }}
      >
        {t("readers.kai.name")}
      </motion.h3>

      <motion.p
        variants={STATION_ITEM}
        className="font-display italic text-[var(--color-paper-faint)] mt-2 mb-7 opacity-80"
        style={{ fontSize: "clamp(0.95rem, 1.2vw, 1.05rem)" }}
      >
        {t("readers.kai.tagline")}
      </motion.p>

      {/* Empty chair — silhouette of a wooden chair viewed from front.
          Carries the "his seat is empty" beat without needing copy to
          spell it out. */}
      <motion.div
        variants={STATION_ITEM}
        className="relative rounded-[3px] overflow-hidden mb-5"
        style={{
          width: "min(280px, 80%)",
          aspectRatio: "4 / 5",
          border: "1px solid var(--color-line)",
          background: "var(--color-ink-1)",
        }}
      >
        <EmptyChair />
      </motion.div>

      {/* Empty desk — single unlit candle sits on the same baseline as
          Luna's strip, so the two columns feel like two tables in the
          same room. The wick has a dashed flame above it: the candle
          hasn't been lit yet. */}
      <motion.div
        variants={STATION_ITEM}
        aria-hidden
        className="relative flex items-end justify-center h-9 mb-6 opacity-50"
        style={{ color: "var(--color-paper-faint)" }}
      >
        <span
          className="absolute left-0 right-0 bottom-0 h-px"
          style={{
            background:
              "linear-gradient(to right, transparent, var(--color-line), transparent)",
          }}
        />
        <svg
          width="10"
          height="20"
          viewBox="0 0 10 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <line x1="5" y1="2" x2="5" y2="6" strokeDasharray="1 1" />
          <rect x="3.5" y="6" width="3" height="13" />
        </svg>
      </motion.div>

      <motion.p
        variants={STATION_ITEM}
        className="text-[var(--color-paper-faint)] mb-8 letter-body"
        style={{ fontSize: "0.98rem", lineHeight: 1.7, maxWidth: "38ch" }}
      >
        {t("readers.kai.teaser.body")}
      </motion.p>

      <motion.div variants={STATION_ITEM}>
        <button type="button" disabled className="btn-ghost" aria-disabled>
          {t("readers.kai.cta_disabled")}
        </button>
      </motion.div>
    </motion.article>
  );
}

/* ─────────────────────────── Lamp fixture ──────────────────────────── */

function Lamp({ lit }: { lit: boolean }) {
  // A small hanging lamp above each station: a 1px cord drops from the
  // top of the column, ending in a glowing bulb. The bulb is amber when
  // lit (with a slow flicker via `.lamp-lit` keyframes), neutral ink
  // when dark. Drawn purely with CSS so it stays sharp at any DPR and
  // respects prefers-reduced-motion automatically.
  return (
    <div aria-hidden className="relative flex flex-col items-center mb-6 md:mb-8">
      <div
        className="w-px"
        style={{ height: 36, background: "var(--color-line)" }}
      />
      <div
        className={lit ? "relative rounded-full lamp-lit" : "relative rounded-full"}
        style={{
          width: 22,
          height: 22,
          background: lit
            ? "radial-gradient(circle at 50% 35%, oklch(94% 0.06 80) 0%, var(--color-amber) 35%, var(--color-amber-deep) 100%)"
            : "radial-gradient(circle at 50% 35%, var(--color-ink-2) 0%, var(--color-ink-1) 100%)",
          boxShadow: lit
            ? "0 0 24px oklch(74% 0.14 72 / 0.7), 0 0 70px oklch(74% 0.14 72 / 0.25)"
            : "none",
        }}
      />
    </div>
  );
}

/* ─────────────────────── Empty chair (Kai) ────────────────────────── */

function EmptyChair() {
  return (
    <div className="absolute inset-0 flex items-end justify-center">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, oklch(28% 0.012 50 / 0.55) 0%, oklch(13% 0.01 45 / 0) 70%)",
        }}
      />
      <svg
        viewBox="0 0 200 250"
        preserveAspectRatio="xMidYMax meet"
        className="h-[88%] w-auto relative"
        aria-hidden
      >
        <g fill="oklch(8% 0.005 50)" opacity="0.95">
          {/* back rail */}
          <rect x="72" y="120" width="56" height="6" rx="1" />
          {/* back posts */}
          <rect x="74" y="126" width="4" height="60" />
          <rect x="122" y="126" width="4" height="60" />
          {/* horizontal slats */}
          <rect x="78" y="135" width="44" height="3" />
          <rect x="78" y="148" width="44" height="3" />
          <rect x="78" y="161" width="44" height="3" />
          {/* seat */}
          <rect x="64" y="186" width="72" height="7" />
          {/* legs */}
          <rect x="66" y="193" width="3" height="55" />
          <rect x="131" y="193" width="3" height="55" />
        </g>
      </svg>
    </div>
  );
}
