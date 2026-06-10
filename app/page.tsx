"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { TarotCard } from "@/components/TarotCard";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { ReadersSection } from "@/components/ReadersSection";
import { useLocale } from "@/components/LocaleProvider";
import { CARDS, cardName } from "@/lib/tarot";
import type { TKey } from "@/lib/i18n";
import { track } from "@/lib/analytics";
import { createClient } from "@/lib/supabase/client";
import { getLatestDailyCard } from "@/lib/db/daily";

// Client-side fallback "tonight's card" used while the daily_cards row
// is loading, or if the DB is empty. /daily reads from the same table,
// so once the cron row arrives both pages agree on card + orientation.
function fallbackCard() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getUTCFullYear(), 0, 0).getTime()) /
      86400000,
  );
  return CARDS[dayOfYear % CARDS.length];
}

// Reusable section reveal — fades up from below when the wrapped element
// enters the viewport. Works through Framer Motion's `whileInView` so it
// fires once and stays settled. `prefers-reduced-motion` is respected by
// motion/react automatically — those users get the final state instantly.
const REVEAL_INITIAL = { opacity: 0, y: 24 };
const REVEAL_VIEW = { opacity: 1, y: 0 };
const REVEAL_VP = { once: false, margin: "0px 0px -10% 0px" };
const REVEAL_T = { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const };

export default function Home() {
  const { t, locale } = useLocale();
  const supabase = useMemo(() => createClient(), []);
  const fallback = useMemo(() => fallbackCard(), []);
  const [daily, setDaily] = useState<{
    card: (typeof CARDS)[number];
    reversed: boolean;
  }>({ card: fallback, reversed: false });

  // Sync with daily_cards so this teaser matches /daily. Swaps the
  // fallback out once the row arrives; if the row is missing we just
  // keep the fallback showing.
  useEffect(() => {
    let cancelled = false;
    getLatestDailyCard(supabase).then((row) => {
      if (cancelled || !row) return;
      const match = CARDS.find((c) => c.id === row.card_id);
      if (match) setDaily({ card: match, reversed: row.reversed });
    });
    return () => {
      cancelled = true;
    };
  }, [supabase]);

  const nightly = daily.card;
  const quoteKey = (`quote.${nightly.id}` as TKey);
  const quote =
    t(quoteKey) === quoteKey ? t("quote.default") : t(quoteKey);

  // Today's date as a hand-stamp on the tonight's-card section. Mounted
  // once per render so the value is stable while the user scrolls — we
  // don't need a midnight rollover effect on a marketing page.
  const dateStamp = useMemo(() => {
    const d = new Date();
    if (locale === "zh") {
      const wd = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][
        d.getDay()
      ];
      return `${d.getMonth() + 1}月${d.getDate()}日 ${wd}`;
    }
    const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
    const mo = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ][d.getMonth()];
    return `${wd} ${d.getDate()} ${mo}`;
  }, [locale]);

  // Fire once per session per locale. Reloads count as a new landing view.
  useEffect(() => {
    track("landing_viewed", { locale });
    // Intentionally only on mount — we don't want to count a locale
    // switch as a new landing; that has its own event.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll-linked behavior on the hero. The N card lifts and dims as you
  // scroll past the hero — it reads as the foreground of an interior
  // we're walking deeper into. The card also rotates a few degrees on
  // the way out, so it feels like a real object catching the light from
  // a different angle as we move.
  //
  // The "scroll to step inside" hint fades the moment a user starts
  // scrolling; the threshold ornament between hero and readers fades IN
  // around the same window so the page never feels empty mid-transition.
  const { scrollY } = useScroll();
  const cardY = useTransform(scrollY, [0, 700], [0, -160]);
  const cardOpacity = useTransform(scrollY, [0, 400, 800], [1, 0.85, 0.3]);
  const cardRotate = useTransform(scrollY, [0, 800], [-6, -10]);
  const scrollHintOpacity = useTransform(scrollY, [0, 200], [1, 0]);
  const thresholdOpacity = useTransform(scrollY, [200, 600], [0, 1]);

  return (
    <>
      <header className="app-shell-header w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </header>

      <main className="home-workspace w-full flex-1">
        {/* HERO — N card stays the iconic right-hand element. On scroll it
            parallaxes up, dims, and rotates a touch — the object feels
            like it's being left behind as we move into the room. */}
        <section className="home-hero relative px-5 pt-8 pb-12 sm:pt-12 sm:pb-16 mx-auto max-w-[680px] md:max-w-none md:pl-[7vw] md:pr-0 md:grid md:grid-cols-[1.1fr_1fr] md:gap-16 md:items-center md:min-h-[85vh]">
          <motion.div
            aria-hidden
            className="home-hero__card flex justify-center md:order-2 mb-6 md:mb-0 md:justify-start md:pr-[5vw]"
            style={{ y: cardY, opacity: cardOpacity, rotate: cardRotate }}
          >
            <div
              className="relative"
              style={{
                filter: "drop-shadow(0 30px 40px oklch(0% 0 0 / 0.5))",
              }}
            >
              <div className="card-idle">
                <TarotCard size="lg" />
              </div>
              <div
                className="absolute inset-0 -z-10 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle at 50% 40%, oklch(58% 0.12 55 / 0.35), transparent 70%)",
                  transform: "scale(1.8)",
                }}
              />
            </div>
          </motion.div>

          <div className="home-hero__copy md:order-1">
            <p className="font-label text-[11px] text-[var(--color-paper-faint)] mb-5">
              {t("landing.kicker")}
            </p>
            <h1
              className="font-display italic leading-[1.02] tracking-[-0.02em] text-[var(--color-paper)]"
              style={{ fontSize: "clamp(2.6rem, 10vw, 5.5rem)" }}
            >
              <span className="block">{t("landing.h1.line1")}</span>
              <span className="block">{t("landing.h1.line2")}</span>
              <span className="block" style={{ color: "var(--color-amber)" }}>
                {t("landing.h1.line3")}
              </span>
            </h1>

            <p
              className="mt-6 max-w-[55ch] text-[var(--color-paper-dim)] whitespace-pre-line"
              style={{ fontSize: "1.1rem", lineHeight: 1.75 }}
            >
              {t("landing.intro")}
            </p>

            <div className="mt-8 flex items-center gap-5 flex-wrap">
              <Link href="/reading/new" className="btn-ink">
                {t("landing.cta")}
              </Link>
              <span className="font-label text-[10px] text-[var(--color-paper-faint)]">
                {t("landing.free")}
              </span>
            </div>

            {/* tiny scroll cue under the CTA — a hairline + small label.
                Fades out as soon as you start scrolling so it never clutters
                the section below. */}
            <motion.div
              aria-hidden
              style={{ opacity: scrollHintOpacity }}
              className="hidden md:flex items-center gap-3 mt-16 text-[var(--color-paper-faint)]"
            >
              <span
                className="h-px w-8"
                style={{ background: "var(--color-line)" }}
              />
              <span className="font-label text-[9px]">{t("landing.scroll_hint")}</span>
            </motion.div>
          </div>
        </section>

        {/* THRESHOLD — a single hairline + a small amber ✦ marks the moment
            the page transitions from "outside" (hero) to "inside" (the shop
            with two reader stations). It's not a section header; it's a
            beat of stillness, like the bell sound when you push a door open.
            Fades in as the user scrolls past the hero so it appears at the
            right moment in the journey. */}
        <motion.div
          aria-hidden
          style={{ opacity: thresholdOpacity }}
          className="flex items-center justify-center gap-5 my-2"
        >
          <span
            className="h-px w-16 sm:w-24"
            style={{
              background:
                "linear-gradient(to right, transparent, var(--color-line) 50%, var(--color-line))",
            }}
          />
          <span
            className="font-display text-[16px]"
            style={{ color: "var(--color-amber)", fontStyle: "normal" }}
          >
            ✦
          </span>
          <span
            className="h-px w-16 sm:w-24"
            style={{
              background:
                "linear-gradient(to right, var(--color-line), var(--color-line) 50%, transparent)",
            }}
          />
        </motion.div>

        {/* READERS — Luna + Kai as two seats inside the shop. */}
        <motion.div
          initial={REVEAL_INITIAL}
          whileInView={REVEAL_VIEW}
          viewport={REVEAL_VP}
          transition={REVEAL_T}
          id="readers"
        >
          <ReadersSection />
        </motion.div>

        {/* TONIGHT'S CARD — Luna's daily pull, teasered for /daily.
            Reveals on scroll-into-view; the card itself catches a small
            tilt as it lands so it feels dealt onto the table rather than
            pasted. The label carries today's date as a hand-stamp ("Luna's
            card · Wed 30 Apr") and the attribution sits as a closing
            signature, the way an artist signs a print. */}
        <motion.section
          initial={REVEAL_INITIAL}
          whileInView={REVEAL_VIEW}
          viewport={REVEAL_VP}
          transition={REVEAL_T}
          className="px-5 pt-14 pb-20 mx-auto max-w-[680px]"
        >
          <div className="flex items-center gap-4 mb-8">
            <div
              className="h-[1px] w-10"
              style={{ background: "var(--color-line)" }}
              aria-hidden
            />
            <p className="font-label text-[10px] text-[var(--color-paper-faint)]">
              {t("landing.tonight.label")}
              <span className="opacity-60 mx-2">·</span>
              {dateStamp}
            </p>
          </div>

          <Link
            href="/daily"
            className="flex gap-6 items-start group hover:bg-[oklch(19%_0.018_52/0.5)] transition-colors rounded-[3px] p-3 -m-3"
          >
            <motion.div
              className="shrink-0"
              initial={{ rotate: -12, y: 10, opacity: 0 }}
              whileInView={{ rotate: 0, y: 0, opacity: 1 }}
              viewport={REVEAL_VP}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              style={{ transformOrigin: "60% 100%" }}
            >
              <TarotCard
                size="md"
                drawn={{ card: nightly, reversed: daily.reversed, position: "present" }}
                flipped
                staticFace
              />
            </motion.div>
            <div className="flex-1 pt-1">
              <p
                className="font-display italic text-[var(--color-paper)] leading-tight mb-3 group-hover:text-[var(--color-amber)] transition-colors"
                style={{ fontSize: "clamp(1.4rem, 4.5vw, 1.9rem)" }}
              >
                {cardName(nightly, locale)}
              </p>
              <p
                className="text-[var(--color-paper-dim)] mb-5"
                style={{ fontSize: "1rem", lineHeight: 1.6 }}
              >
                {quote}
              </p>
              <p
                className="font-label text-[10px] text-[var(--color-paper-faint)] flex items-center gap-3"
                aria-hidden
              >
                <span
                  className="inline-block h-[1px] w-4"
                  style={{ background: "var(--color-paper-faint)" }}
                />
                {t("landing.tonight.attr")}
              </p>
            </div>
          </Link>
        </motion.section>
      </main>

      <footer className="px-5 py-10 border-t border-[var(--color-line)] text-center">
        <p className="font-label text-[9px] text-[var(--color-paper-faint)] mb-3">
          {t("landing.footer")}
        </p>
        <nav className="font-label text-[9px] flex items-center justify-center gap-3 text-[var(--color-paper-faint)]">
          <Link
            href="/privacy"
            className="hover:text-[var(--color-paper)] transition-colors"
          >
            {t("footer.privacy")}
          </Link>
          <span className="opacity-40">·</span>
          <Link
            href="/terms"
            className="hover:text-[var(--color-paper)] transition-colors"
          >
            {t("footer.terms")}
          </Link>
        </nav>
      </footer>

      <style>{`
        @keyframes card-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-22px); }
        }
        .card-idle {
          animation: card-float 4.5s ease-in-out infinite;
        }
      `}</style>
    </>
  );
}
