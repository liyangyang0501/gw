"use client";

// Landing-page "readers" section — introduces the reader characters
// (Luna today, Kai as "coming soon") in an inline panel with a tab
// selector at the top. The panel is always visible and swaps content
// on tab change; no modal overlay. Draws from MMO character-select
// patterns (e.g. the 剑网3 clan page) where the current character
// lives on the page, not behind a popup.
//
// Portrait wiring when real立绘 PNGs land:
//   - Drop at public/readers/luna.png (or kai.png)
//   - Replace the nulls in LUNA_PORTRAIT_SRC / KAI_PORTRAIT_SRC below
//   - The placeholder visuals fall away automatically
// Kai's silhouette stays rendered during his "coming soon" phase even
// once his portrait exists — swap the KaiPanel body when he ships.

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLocale } from "./LocaleProvider";
import { track } from "@/lib/analytics";

const LUNA_PORTRAIT_SRC: string | null = "/readers/luna.png";
// Kai stays silhouette until his rollout.
const KAI_PORTRAIT_SRC: string | null = null;

type ReaderId = "luna" | "kai";

export function ReadersSection() {
  const { t } = useLocale();
  const [active, setActive] = useState<ReaderId>("luna");

  const select = (reader: ReaderId) => {
    if (reader === active) return;
    setActive(reader);
    track("reader_drawer_opened", { reader });
  };

  return (
    <section className="px-5 py-14 mx-auto max-w-[1040px]">
      <div className="flex items-center gap-4 mb-6">
        <div
          className="h-[1px] w-10"
          style={{ background: "var(--color-line)" }}
          aria-hidden
        />
        <p className="font-label text-[10px] text-[var(--color-paper-faint)]">
          {t("readers.section.label")}
        </p>
      </div>

      {/* Tab selector */}
      <div
        className="flex gap-0 mb-6 border-b"
        style={{ borderColor: "var(--color-line)" }}
        role="tablist"
      >
        <ReaderTab
          reader="luna"
          name={t("readers.luna.name")}
          active={active === "luna"}
          onClick={() => select("luna")}
        />
        <ReaderTab
          reader="kai"
          name={t("readers.kai.name")}
          comingSoon
          active={active === "kai"}
          onClick={() => select("kai")}
        />
      </div>

      {/* Inline panel — content swaps, panel stays mounted */}
      <div
        className="relative"
        style={{ minHeight: "clamp(480px, 62vh, 620px)" }}
      >
        <AnimatePresence mode="wait">
          {active === "luna" ? (
            <motion.div
              key="luna"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <LunaPanel />
            </motion.div>
          ) : (
            <motion.div
              key="kai"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <KaiPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function ReaderTab({
  reader,
  name,
  active,
  comingSoon,
  onClick,
}: {
  reader: ReaderId;
  name: string;
  active: boolean;
  comingSoon?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className="relative px-5 py-3 font-display italic transition-colors"
      style={{
        fontSize: "1.2rem",
        color: active
          ? "var(--color-paper)"
          : "var(--color-paper-faint)",
      }}
    >
      <span className="inline-flex items-baseline gap-2">
        {name}
        {comingSoon && (
          <span
            className="font-label text-[9px] tracking-[0.15em] uppercase not-italic"
            style={{
              color: active
                ? "var(--color-amber)"
                : "var(--color-paper-faint)",
            }}
          >
            ✦
          </span>
        )}
      </span>
      {active && (
        <span
          className="absolute left-0 right-0 -bottom-[1px] h-[2px]"
          style={{ background: "var(--color-amber)" }}
          aria-hidden
        />
      )}
    </button>
  );
}

function LunaPanel() {
  const { t } = useLocale();
  return (
    <div className="grid md:grid-cols-[1fr_0.85fr] gap-6 md:gap-10 items-stretch">
      {/* Left: text */}
      <div className="flex flex-col gap-6 md:py-3 order-2 md:order-1">
        <div>
          <h3
            className="font-display italic text-[var(--color-paper)] leading-[0.95] tracking-[-0.02em]"
            style={{ fontSize: "clamp(2.4rem, 7vw, 3.6rem)" }}
          >
            {t("readers.luna.name")}
          </h3>
          <p
            className="mt-3 text-[var(--color-paper-dim)]"
            style={{ fontSize: "1rem", lineHeight: 1.5 }}
          >
            {t("readers.luna.tagline")}
          </p>
        </div>

        <div
          className="space-y-4 text-[var(--color-paper-dim)] max-w-[55ch]"
          style={{ fontSize: "1rem", lineHeight: 1.75 }}
        >
          <p>{t("readers.luna.bio.p1")}</p>
          <p>{t("readers.luna.bio.p2")}</p>
          <p
            className="font-display italic text-[var(--color-paper)] pt-1"
            style={{ fontSize: "1.05rem" }}
          >
            {t("readers.luna.sig")}
          </p>
        </div>

        <div className="pt-5 mt-auto border-t border-[var(--color-line)] flex flex-col gap-3">
          <TraitRow
            label={t("readers.luna.does.label")}
            body={t("readers.luna.does.body")}
            accent
          />
          <TraitRow
            label={t("readers.luna.doesnt.label")}
            body={t("readers.luna.doesnt.body")}
          />
        </div>
      </div>

      {/* Right: portrait — aspect matches source 9:16 so full body shows */}
      <div
        className="relative rounded-[3px] overflow-hidden order-1 md:order-2 aspect-[9/16] md:aspect-auto md:min-h-[640px]"
        style={{
          background: "oklch(12% 0.008 45)",
          border: "1px solid var(--color-line)",
        }}
      >
        <Portrait
          src={LUNA_PORTRAIT_SRC}
          name={t("readers.luna.name")}
          silhouette={false}
        />
      </div>
    </div>
  );
}

function KaiPanel() {
  const { t } = useLocale();
  return (
    <div className="grid md:grid-cols-[1fr_0.85fr] gap-6 md:gap-10 items-stretch">
      {/* Left: teaser text */}
      <div className="flex flex-col gap-6 md:py-3 md:justify-center order-2 md:order-1">
        <div>
          <h3
            className="font-display italic text-[var(--color-paper)] leading-[0.95] tracking-[-0.02em]"
            style={{ fontSize: "clamp(2.4rem, 7vw, 3.6rem)" }}
          >
            {t("readers.kai.name")}
          </h3>
          <p
            className="mt-3 font-label text-[11px] text-[var(--color-amber)] tracking-[0.25em] uppercase"
          >
            {t("readers.kai.teaser.label")}
          </p>
        </div>

        <p
          className="text-[var(--color-paper-dim)] max-w-[45ch]"
          style={{ fontSize: "1rem", lineHeight: 1.75 }}
        >
          {t("readers.kai.teaser.body")}
        </p>
      </div>

      {/* Right: silhouette — same aspect as Luna for layout consistency */}
      <div
        className="relative rounded-[3px] overflow-hidden order-1 md:order-2 aspect-[9/16] md:aspect-auto md:min-h-[640px]"
        style={{
          background: "oklch(12% 0.008 45)",
          border: "1px solid var(--color-line)",
        }}
      >
        {KAI_PORTRAIT_SRC ? (
          <Portrait
            src={KAI_PORTRAIT_SRC}
            name={t("readers.kai.name")}
            silhouette={false}
          />
        ) : (
          <KaiSilhouette />
        )}
      </div>
    </div>
  );
}

function Portrait({
  src,
  name,
  silhouette,
}: {
  src: string | null;
  name: string;
  silhouette: boolean;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        className="absolute inset-0 w-full h-full object-cover"
      />
    );
  }
  if (silhouette) {
    return <KaiSilhouette />;
  }
  return <LunaPlaceholder name={name} />;
}

function LunaPlaceholder({ name }: { name: string }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{
        background:
          "linear-gradient(140deg, oklch(26% 0.04 55) 0%, oklch(19% 0.02 52) 55%, oklch(14% 0.01 45) 100%)",
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 58%, oklch(58% 0.12 55 / 0.22), transparent 60%)",
        }}
        aria-hidden
      />
      <span
        className="font-display italic relative"
        style={{
          fontSize: "clamp(4rem, 14vw, 7rem)",
          color: "oklch(58% 0.12 55 / 0.55)",
          letterSpacing: "-0.04em",
        }}
        aria-hidden
      >
        {name.charAt(0)}
      </span>
      <span
        className="absolute bottom-3 left-1/2 -translate-x-1/2 font-label text-[8px] tracking-[0.2em] uppercase"
        style={{ color: "oklch(58% 0.12 55 / 0.55)" }}
        aria-hidden
      >
        portrait · placeholder
      </span>
    </div>
  );
}

function KaiSilhouette() {
  return (
    <div
      className="absolute inset-0 flex items-end justify-center"
      style={{ background: "oklch(13% 0.008 45)" }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 85%, oklch(22% 0.02 50 / 0.8), transparent 70%)",
        }}
        aria-hidden
      />
      <svg
        viewBox="0 0 100 150"
        className="h-[94%] w-auto relative"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden
      >
        <path
          d="M50 8 C56 8 60 14 60 22 C60 29 55 34 50 34 C45 34 40 29 40 22 C40 14 44 8 50 8 Z
             M36 36 L64 36 L70 50 L70 84 L64 86 L61 144 L54 144 L52 90 L48 90 L46 144 L39 144 L36 86 L30 84 L30 50 Z"
          fill="oklch(6% 0 0)"
          stroke="oklch(20% 0.02 50)"
          strokeWidth="0.6"
        />
      </svg>
    </div>
  );
}

function TraitRow({
  label,
  body,
  accent,
}: {
  label: string;
  body: string;
  accent?: boolean;
}) {
  return (
    <div className="flex gap-5 items-start">
      <span
        className="font-label text-[10px] tracking-[0.2em] uppercase shrink-0 w-16 pt-1"
        style={{
          color: accent
            ? "var(--color-amber)"
            : "var(--color-paper-faint)",
        }}
      >
        {label}
      </span>
      <span
        className="text-[var(--color-paper-dim)]"
        style={{ fontSize: "0.95rem", lineHeight: 1.5 }}
      >
        {body}
      </span>
    </div>
  );
}
