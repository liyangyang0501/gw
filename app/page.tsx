"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { Wordmark } from "@/components/Wordmark";
import { TarotCard } from "@/components/TarotCard";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { useLocale } from "@/components/LocaleProvider";
import { CARDS, cardName } from "@/lib/tarot";
import type { TKey } from "@/lib/i18n";
import { track } from "@/lib/analytics";

// Deterministic "tonight's card" — same card all day, rotates daily.
function tonightsCard() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000,
  );
  return CARDS[dayOfYear % CARDS.length];
}

export default function Home() {
  const { t, locale } = useLocale();
  const nightly = useMemo(() => tonightsCard(), []);
  const quoteKey = (`quote.${nightly.id}` as TKey);
  const quote =
    t(quoteKey) === quoteKey ? t("quote.default") : t(quoteKey);

  // Fire once per session per locale. Reloads count as a new landing view.
  useEffect(() => {
    track("landing_viewed", { locale });
    // Intentionally only on mount — we don't want to count a locale
    // switch as a new landing; that has its own event.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <header className="w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </header>

      <main className="w-full flex-1">
        {/* HERO */}
        <section className="relative px-5 pt-10 pb-24 sm:pt-16 sm:pb-32 mx-auto max-w-[680px] md:max-w-none md:pl-[7vw] md:pr-0 md:grid md:grid-cols-[1.1fr_1fr] md:gap-16 md:items-center md:min-h-[85vh]">
          <div
            aria-hidden
            className="flex justify-center md:order-2 mb-10 md:mb-0 md:justify-start md:pr-[5vw]"
          >
            <div
              className="relative"
              style={{
                transform: "rotate(-6deg)",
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
          </div>

          <div className="md:order-1">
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
              className="mt-8 max-w-[30ch] text-[var(--color-paper-dim)]"
              style={{ fontSize: "1.1rem", lineHeight: 1.65 }}
            >
              {t("landing.intro")}
            </p>

            <div className="mt-10 flex items-center gap-5 flex-wrap">
              <Link href="/reading/new" className="btn-ink">
                {t("landing.cta")}
              </Link>
              <span className="font-label text-[10px] text-[var(--color-paper-faint)]">
                {t("landing.free")}
              </span>
            </div>
          </div>
        </section>

        {/* MEET LUNA — like a letter */}
        <section className="px-5 py-20 mx-auto max-w-[680px] relative">
          <div
            className="absolute left-5 top-0 w-[1px] h-16"
            style={{ background: "var(--color-line)" }}
            aria-hidden
          />
          <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-6">
            {t("landing.letter.label")}
          </p>
          <div
            className="font-body text-[var(--color-paper-dim)] max-w-[55ch]"
            style={{ fontSize: "1.15rem", lineHeight: 1.75 }}
          >
            <p className="mb-5">
              <span
                className="font-display italic float-left pr-3 pt-1"
                style={{
                  fontSize: "3.4rem",
                  lineHeight: 0.85,
                  color: "var(--color-amber)",
                }}
              >
                {t("landing.letter.p1.lead")}
              </span>
              {t("landing.letter.p1.rest")}
            </p>
            <p className="mb-5">{t("landing.letter.p2")}</p>
            <p
              className="font-display italic"
              style={{ color: "var(--color-paper)" }}
            >
              {t("landing.letter.sig")}
            </p>
          </div>
        </section>

        {/* TONIGHT'S CARD — visual teaser; the real daily lives at /daily. */}
        <section className="px-5 py-20 mx-auto max-w-[680px]">
          <div className="flex items-center gap-4 mb-8">
            <div
              className="h-[1px] w-10"
              style={{ background: "var(--color-line)" }}
              aria-hidden
            />
            <p className="font-label text-[10px] text-[var(--color-paper-faint)]">
              {t("landing.tonight.label")}
            </p>
          </div>

          <Link
            href="/daily"
            className="flex gap-6 items-start group hover:bg-[oklch(19%_0.018_52/0.5)] transition-colors rounded-[3px] p-3 -m-3"
          >
            <div className="shrink-0">
              <TarotCard
                size="md"
                drawn={{ card: nightly, reversed: false, position: "present" }}
                flipped
              />
            </div>
            <div className="flex-1 pt-1">
              <p
                className="font-display italic text-[var(--color-paper)] leading-tight mb-3 group-hover:text-[var(--color-amber)] transition-colors"
                style={{ fontSize: "clamp(1.4rem, 4.5vw, 1.9rem)" }}
              >
                {cardName(nightly, locale)}
              </p>
              <p
                className="text-[var(--color-paper-dim)]"
                style={{ fontSize: "1rem", lineHeight: 1.6 }}
              >
                {quote}
              </p>
            </div>
          </Link>
        </section>

        {/* Final CTA */}
        <section className="px-5 pt-10 pb-24 mx-auto max-w-[680px] text-center">
          <p
            className="font-display italic text-[var(--color-paper)] mb-6"
            style={{ fontSize: "clamp(1.5rem, 5vw, 2.2rem)", lineHeight: 1.2 }}
          >
            {t("landing.final.q")}
          </p>
          <Link href="/reading/new" className="btn-ink">
            {t("landing.final.cta")}
          </Link>
        </section>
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
          50% { transform: translateY(-8px); }
        }
        .card-idle {
          animation: card-float 6s ease-in-out infinite;
        }
      `}</style>
    </>
  );
}
