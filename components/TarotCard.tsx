"use client";

import { motion } from "motion/react";
import type { DrawnCard } from "@/lib/tarot";
import { cardName } from "@/lib/tarot";
import { hasCardArt, cardArtUrl } from "@/lib/card-art";
import { useLocale } from "./LocaleProvider";

type Size = "sm" | "md" | "lg";

const SIZES: Record<Size, { w: number; h: number; nameSize: string; numeralSize: string; glyphSize: string }> = {
  sm: { w: 96, h: 144, nameSize: "text-[13px]", numeralSize: "text-[10px]", glyphSize: "text-xl" },
  md: { w: 140, h: 210, nameSize: "text-[15px]", numeralSize: "text-[11px]", glyphSize: "text-2xl" },
  lg: { w: 200, h: 300, nameSize: "text-lg", numeralSize: "text-xs", glyphSize: "text-4xl" },
};

type Props = {
  drawn?: DrawnCard | null;
  flipped?: boolean;
  size?: Size;
  delay?: number;
  showPositionLabel?: boolean;
  /** Which character's art pack to check for painted faces. Defaults to
   *  "luna" since that's the only active reader today. Pass "kai" when
   *  Kai ships. If no painted art exists for this card under the pack,
   *  falls back to the code-drawn CardFace automatically. */
  artPack?: string;
  /** Override the static LUNA_ART registry lookup. Only set from pages
   *  that have verified the PNG exists themselves (e.g. /art-preview
   *  which scans the filesystem at request time). Production surfaces
   *  leave this undefined and rely on hasCardArt(). */
  forceArt?: boolean;
  /** Skip the back→front flip animation and render the front face
   *  immediately. For "recap" surfaces like the chat SpreadStrip where
   *  the user already watched the flip on the reading page and doesn't
   *  need to see it again. Only meaningful when flipped=true. */
  staticFace?: boolean;
};

export function TarotCard({
  drawn,
  flipped = false,
  size = "md",
  delay = 0,
  showPositionLabel = false,
  artPack = "luna",
  forceArt,
  staticFace = false,
}: Props) {
  const { w, h, nameSize, numeralSize, glyphSize } = SIZES[size];
  const showFace = flipped && drawn;
  const skipFlipAnim = staticFace && showFace;
  const reversed = drawn?.reversed ?? false;
  const { locale, t } = useLocale();
  // Use painted art if available for this (pack, card). Otherwise fall
  // back to the code-drawn face. Roman numeral + card name are always
  // overlaid by code regardless — one painting serves both locales.
  const hasArt = drawn
    ? (forceArt ?? hasCardArt(artPack, drawn.card.id))
    : false;

  return (
    <div className="flex flex-col items-center gap-3" style={{ perspective: 1200 }}>
      <motion.div
        className="relative"
        style={{
          width: w,
          height: h,
          transformStyle: "preserve-3d",
        }}
        initial={skipFlipAnim ? false : { rotateY: 0 }}
        animate={{ rotateY: showFace ? 180 : 0 }}
        transition={{
          delay,
          duration: skipFlipAnim ? 0 : 0.9,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {/* Back face */}
        <div
          className="absolute inset-0 rounded-[3px]"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            background:
              "linear-gradient(135deg, oklch(26% 0.035 40), oklch(19% 0.025 45))",
            border: "1px solid oklch(42% 0.05 55 / 0.6)",
            boxShadow:
              "0 0 0 1px oklch(58% 0.12 55 / 0.25) inset, 0 18px 40px -18px oklch(0% 0 0 / 0.8)",
          }}
        >
          <CardBackPattern />
        </div>

        {/* Front face */}
        <div
          className="absolute inset-0 rounded-[3px] overflow-hidden"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: `rotateY(180deg) ${reversed ? "rotate(180deg)" : ""}`,
            background:
              "linear-gradient(180deg, oklch(92% 0.02 75) 0%, oklch(87% 0.025 68) 100%)",
            color: "var(--color-ink-0)",
            border: "1px solid oklch(62% 0.08 55 / 0.6)",
            boxShadow:
              "0 0 0 1px oklch(58% 0.12 55 / 0.3) inset, 0 18px 40px -18px oklch(0% 0 0 / 0.8)",
          }}
        >
          {drawn && hasArt && (
            <PaintedFace
              drawn={drawn}
              artPack={artPack}
              nameSize={nameSize}
              numeralSize={numeralSize}
              displayName={cardName(drawn.card, locale)}
            />
          )}
          {drawn && !hasArt && (
            <CardFace
              drawn={drawn}
              nameSize={nameSize}
              numeralSize={numeralSize}
              glyphSize={glyphSize}
              displayName={cardName(drawn.card, locale)}
            />
          )}
        </div>
      </motion.div>

      {showPositionLabel && drawn && (
        <div className="flex flex-col items-center gap-0.5">
          <span className="font-label text-[10px] text-[var(--color-paper-faint)]">
            {t(`pos.${drawn.position}` as "pos.past" | "pos.present" | "pos.future")}
          </span>
          {reversed && (
            <span
              className="font-label text-[9px]"
              style={{ color: "var(--color-wine)" }}
            >
              {t("pos.reversed")}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function CardBackPattern() {
  // Monogram "N" + filigree — rendered in SVG so it scales crisply
  return (
    <svg
      viewBox="0 0 100 150"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full"
      aria-hidden
    >
      <defs>
        <pattern id="noctua-weave" width="8" height="8" patternUnits="userSpaceOnUse">
          <path
            d="M0 4 L8 4 M4 0 L4 8"
            stroke="oklch(42% 0.05 55 / 0.35)"
            strokeWidth="0.3"
          />
        </pattern>
      </defs>
      {/* Weave backdrop */}
      <rect x="6" y="6" width="88" height="138" fill="url(#noctua-weave)" />
      {/* Inner frame */}
      <rect
        x="10"
        y="10"
        width="80"
        height="130"
        fill="none"
        stroke="oklch(62% 0.1 55 / 0.55)"
        strokeWidth="0.4"
      />
      <rect
        x="13"
        y="13"
        width="74"
        height="124"
        fill="none"
        stroke="oklch(62% 0.1 55 / 0.35)"
        strokeWidth="0.3"
      />
      {/* Top ornament */}
      <text
        x="50"
        y="28"
        textAnchor="middle"
        fontSize="7"
        fill="oklch(74% 0.14 72 / 0.9)"
        fontFamily="var(--font-display)"
      >
        ✦
      </text>
      {/* Monogram N */}
      <text
        x="50"
        y="88"
        textAnchor="middle"
        fontSize="38"
        fill="oklch(74% 0.14 72 / 0.75)"
        fontFamily="var(--font-display)"
        fontStyle="italic"
      >
        N
      </text>
      {/* Bottom ornament */}
      <text
        x="50"
        y="128"
        textAnchor="middle"
        fontSize="7"
        fill="oklch(74% 0.14 72 / 0.9)"
        fontFamily="var(--font-display)"
      >
        ✦
      </text>
    </svg>
  );
}

function CardFace({
  drawn,
  nameSize,
  numeralSize,
  glyphSize,
  displayName,
}: {
  drawn: DrawnCard;
  nameSize: string;
  numeralSize: string;
  glyphSize: string;
  displayName: string;
}) {
  const { card } = drawn;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-between py-4 px-3">
      {/* Decorative double border */}
      <div
        className="absolute inset-[5px] pointer-events-none"
        style={{
          border: "0.5px solid oklch(42% 0.08 55 / 0.5)",
        }}
      />
      <div
        className="absolute inset-[9px] pointer-events-none"
        style={{
          border: "0.5px solid oklch(42% 0.08 55 / 0.3)",
        }}
      />

      {/* Top: numeral */}
      <div
        className={`font-label ${numeralSize} pt-1`}
        style={{ color: "oklch(38% 0.09 55)" }}
      >
        {card.numeral}
      </div>

      {/* Middle: glyph.
          U+FE0E after the codepoint is the text-presentation variation
          selector — forces the OS to render zodiac / astrological symbols
          (♋ ♌ ♃ ♈ …) as text, not color emoji. */}
      <div
        className={`font-display ${glyphSize} leading-none`}
        style={{
          color: "oklch(35% 0.1 55)",
          fontVariantEmoji: "text",
        }}
      >
        {card.glyph + "\uFE0E"}
      </div>

      {/* Bottom: card name */}
      <div
        className={`font-display ${nameSize} text-center leading-tight px-1`}
        style={{ color: "oklch(22% 0.04 35)" }}
      >
        {displayName || card.name}
      </div>
    </div>
  );
}

// Painted face — when a hand-illustrated PNG exists for this card in
// the given art pack, render it full-bleed and overlay the Roman numeral
// (top) + card name (bottom). One illustration serves both en + zh by
// keeping the text in code. The double-border is kept for visual
// consistency with the code-drawn CardFace.
//
// Label readability: several paintings (Fool, Empress, High Priestess)
// have focal content running all the way to the bottom edge, so the
// card name used to collide with figures in the art. Two gradient
// vignettes — a light cream wash at the top and a dark dusk wash at
// the bottom — give the text a readable backdrop without hiding the
// painting. The bottom name flips to cream on top of the dark wash;
// the top numeral stays in its reddish-brown ink on the light wash.
function PaintedFace({
  drawn,
  artPack,
  nameSize,
  numeralSize,
  displayName,
}: {
  drawn: DrawnCard;
  artPack: string;
  nameSize: string;
  numeralSize: string;
  displayName: string;
}) {
  const { card } = drawn;
  return (
    <div className="absolute inset-0">
      {/* Full-bleed painting — composition extends edge to edge. */}
      <img
        src={cardArtUrl(artPack, card.id)}
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        draggable={false}
      />

      {/* Top vignette — light cream wash that lifts the numeral off
          busy skies or treelines. Fades to transparent over ~25% of
          the card height so the painting's composition is preserved. */}
      <div
        className="absolute inset-x-0 top-0 pointer-events-none"
        style={{
          height: "26%",
          background:
            "linear-gradient(to bottom, oklch(92% 0.04 75 / 0.85) 0%, oklch(92% 0.04 75 / 0) 100%)",
        }}
      />

      {/* Bottom vignette — dark dusk wash behind the card name. This is
          the load-bearing fix for cards where figures or ground detail
          run to the bottom edge (Fool's dog, Empress's robe hem, etc.). */}
      <div
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        style={{
          height: "30%",
          background:
            "linear-gradient(to top, oklch(22% 0.04 35 / 0.72) 0%, oklch(22% 0.04 35 / 0) 100%)",
        }}
      />

      {/* Decorative double border, drawn on top of the painting. */}
      <div
        className="absolute inset-[5px] pointer-events-none"
        style={{ border: "0.5px solid oklch(42% 0.08 55 / 0.5)" }}
      />
      <div
        className="absolute inset-[9px] pointer-events-none"
        style={{ border: "0.5px solid oklch(42% 0.08 55 / 0.3)" }}
      />

      {/* Numeral — pinned just inside the inner border at the very top,
          centered. Sits on the light vignette above, which keeps the
          reddish ink legible even when the sky is detailed. */}
      <div
        className={`absolute top-[12px] left-0 right-0 text-center font-label ${numeralSize} pointer-events-none`}
        style={{ color: "oklch(30% 0.09 55)" }}
      >
        {card.numeral}
      </div>

      {/* Card name — symmetrically pinned near the bottom edge. Cream
          on the dark bottom vignette; the color inverts from the old
          dark-on-light because the wash behind it is now dusk-tinted. */}
      <div
        className={`absolute bottom-[12px] left-0 right-0 text-center font-display ${nameSize} leading-tight px-1 pointer-events-none`}
        style={{ color: "oklch(95% 0.02 75)" }}
      >
        {displayName || card.name}
      </div>
    </div>
  );
}
