"use client";

// Landing-page section that introduces the reader characters (Luna today,
// Kai as a "coming soon" teaser). Each reader is a card that opens a
// right-side drawer with a full-body portrait + a first-person bio.
//
// Portrait wiring for when real立绘 PNGs land:
//   - Drop the painting at public/readers/luna.png (or kai.png)
//   - Replace the nulls in LUNA_PORTRAIT_SRC / KAI_PORTRAIT_SRC below
//   - The placeholder components fall away automatically
// Kai's silhouette stays rendered for the "coming soon" state even once
// his portrait exists — swap the KaiContent body when his character ships.

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLocale } from "./LocaleProvider";
import { track } from "@/lib/analytics";

// Swap to "/readers/luna.png" once the painted portrait ships.
const LUNA_PORTRAIT_SRC: string | null = null;
// Kai stays silhouette until his rollout.
const KAI_PORTRAIT_SRC: string | null = null;

type ReaderId = "luna" | "kai";

export function ReadersSection() {
  const { t } = useLocale();
  const [open, setOpen] = useState<ReaderId | null>(null);

  const openDrawer = (reader: ReaderId) => {
    setOpen(reader);
    track("reader_drawer_opened", { reader });
  };
  const closeDrawer = () => {
    if (open) track("reader_drawer_closed", { reader: open });
    setOpen(null);
  };

  return (
    <>
      <section className="px-5 py-14 mx-auto max-w-[680px]">
        <div className="flex items-center gap-4 mb-8">
          <div
            className="h-[1px] w-10"
            style={{ background: "var(--color-line)" }}
            aria-hidden
          />
          <p className="font-label text-[10px] text-[var(--color-paper-faint)]">
            {t("readers.section.label")}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <ReaderCard
            reader="luna"
            name={t("readers.luna.name")}
            tagline={t("readers.luna.tagline")}
            portraitSrc={LUNA_PORTRAIT_SRC}
            onClick={() => openDrawer("luna")}
          />
          <ReaderCard
            reader="kai"
            name={t("readers.kai.name")}
            tagline={t("readers.kai.tagline")}
            portraitSrc={KAI_PORTRAIT_SRC}
            comingSoon
            onClick={() => openDrawer("kai")}
          />
        </div>
      </section>

      <ReaderDrawer open={open} onClose={closeDrawer} />
    </>
  );
}

function ReaderCard({
  reader,
  name,
  tagline,
  portraitSrc,
  comingSoon,
  onClick,
}: {
  reader: ReaderId;
  name: string;
  tagline: string;
  portraitSrc: string | null;
  comingSoon?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex flex-col items-stretch rounded-[3px] border border-[var(--color-line)] overflow-hidden hover:border-[var(--color-amber)] transition-colors text-left"
      style={{ background: "oklch(19% 0.018 52 / 0.4)" }}
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        <Portrait
          src={portraitSrc}
          name={name}
          silhouette={reader === "kai"}
        />
        {comingSoon && (
          <div
            className="absolute top-2 right-2 px-2 py-1 text-[9px] font-label tracking-[0.15em] uppercase rounded"
            style={{
              background: "oklch(10% 0 0 / 0.7)",
              color: "var(--color-paper-faint)",
              backdropFilter: "blur(4px)",
            }}
          >
            ✦
          </div>
        )}
      </div>
      <div className="px-4 py-3">
        <p
          className="font-display italic text-[var(--color-paper)] group-hover:text-[var(--color-amber)] transition-colors"
          style={{ fontSize: "1.25rem", lineHeight: 1.1 }}
        >
          {name}
        </p>
        <p
          className="mt-1 text-[var(--color-paper-dim)]"
          style={{ fontSize: "0.78rem", lineHeight: 1.4 }}
        >
          {tagline}
        </p>
      </div>
    </button>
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

// Placeholder — amber-lit gradient with the reader's initial as a display
// glyph. Removed once LUNA_PORTRAIT_SRC is set.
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
          fontSize: "clamp(3.5rem, 14vw, 6rem)",
          color: "oklch(58% 0.12 55 / 0.55)",
          letterSpacing: "-0.04em",
        }}
        aria-hidden
      >
        {name.charAt(0)}
      </span>
      <span
        className="absolute bottom-2 left-1/2 -translate-x-1/2 font-label text-[8px] tracking-[0.2em] uppercase"
        style={{ color: "oklch(58% 0.12 55 / 0.55)" }}
        aria-hidden
      >
        portrait · placeholder
      </span>
    </div>
  );
}

// Simple ink silhouette used for Kai's teaser state. Kept as inline SVG so
// there's nothing to fetch and no flash of empty image.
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

function ReaderDrawer({
  open,
  onClose,
}: {
  open: ReaderId | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            key="scrim"
            type="button"
            aria-hidden
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-[70]"
            style={{ background: "oklch(0% 0 0 / 0.78)", border: "none" }}
          />

          <motion.div
            key="drawer"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 80 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-0 top-0 bottom-0 z-[71] w-full sm:max-w-[680px] overflow-y-auto"
            style={{
              background: "oklch(15% 0.012 50)",
              borderLeft: "1px solid var(--color-line)",
              boxShadow: "-30px 0 60px -30px oklch(0% 0 0 / 0.8)",
            }}
          >
            {open === "luna" ? (
              <LunaContent onClose={onClose} />
            ) : (
              <KaiContent onClose={onClose} />
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function LunaContent({ onClose }: { onClose: () => void }) {
  const { t } = useLocale();
  return (
    <div className="flex flex-col md:flex-row md:min-h-full">
      <CloseButton onClose={onClose} />

      {/* Portrait — top on mobile, right on desktop */}
      <div
        className="md:w-[45%] md:order-2 md:shrink-0 relative"
        style={{ background: "oklch(12% 0.008 45)" }}
      >
        <div className="aspect-[3/4] md:aspect-auto md:h-full relative">
          <Portrait
            src={LUNA_PORTRAIT_SRC}
            name={t("readers.luna.name")}
            silhouette={false}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 md:order-1 px-6 md:px-10 py-10 md:py-14 flex flex-col gap-7">
        <div>
          <p className="font-label text-[10px] text-[var(--color-amber)] tracking-[0.2em] uppercase mb-4">
            {t("readers.drawer.label")}
          </p>
          <h2
            className="font-display italic text-[var(--color-paper)] leading-[0.95] tracking-[-0.02em]"
            style={{ fontSize: "clamp(2.4rem, 7vw, 3.6rem)" }}
          >
            {t("readers.luna.name")}
          </h2>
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
    </div>
  );
}

function KaiContent({ onClose }: { onClose: () => void }) {
  const { t } = useLocale();
  return (
    <div className="flex flex-col md:flex-row md:min-h-full">
      <CloseButton onClose={onClose} />

      <div
        className="md:w-[45%] md:order-2 md:shrink-0 relative"
        style={{ background: "oklch(12% 0.008 45)" }}
      >
        <div className="aspect-[3/4] md:aspect-auto md:h-full relative">
          <KaiSilhouette />
        </div>
      </div>

      <div className="flex-1 md:order-1 px-6 md:px-10 py-10 md:py-14 flex flex-col gap-6 md:justify-center">
        <div>
          <p className="font-label text-[10px] text-[var(--color-amber)] tracking-[0.2em] uppercase mb-4">
            {t("readers.drawer.label")}
          </p>
          <h2
            className="font-display italic text-[var(--color-paper)] leading-[0.95] tracking-[-0.02em]"
            style={{ fontSize: "clamp(2.4rem, 7vw, 3.6rem)" }}
          >
            {t("readers.kai.name")}
          </h2>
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

function CloseButton({ onClose }: { onClose: () => void }) {
  const { t } = useLocale();
  return (
    <button
      type="button"
      onClick={onClose}
      className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-full text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
      style={{ background: "oklch(0% 0 0 / 0.35)" }}
      aria-label={t("readers.drawer.close")}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d="M4 4L12 12M12 4L4 12"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
