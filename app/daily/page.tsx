"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { TarotCard } from "@/components/TarotCard";
import { PushToggle } from "@/components/PushToggle";
import { useLocale } from "@/components/LocaleProvider";
import { createClient } from "@/lib/supabase/client";
import { getLatestDailyCard, type DailyCardRow } from "@/lib/db/daily";
import { CARDS, type TarotCard as TarotCardData } from "@/lib/tarot";

// Public "card of the day" page. Reads from daily_cards (RLS lets
// anonymous users select), and if no row exists at all yet — e.g.
// brand-new Supabase project before the first cron run — falls back
// to a deterministic card computed client-side. No AI note in that
// case; we'd rather show an honest placeholder than a fake note.
export default function DailyPage() {
  const { t, locale } = useLocale();
  const supabase = useMemo(() => createClient(), []);

  const [row, setRow] = useState<DailyCardRow | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    getLatestDailyCard(supabase).then((r) => {
      if (!cancelled) setRow(r);
    });
    return () => {
      cancelled = true;
    };
  }, [supabase]);

  // Deterministic fallback — same rotating-by-day-of-year logic the
  // landing page used to use. Only surfaces if the DB is empty.
  const fallbackCard = useMemo(() => {
    const doy = Math.floor(
      (Date.now() -
        new Date(new Date().getUTCFullYear(), 0, 0).getTime()) /
        86400000,
    );
    return CARDS[doy % CARDS.length];
  }, []);

  // Resolve what to render
  const loaded = row !== undefined;
  const card: TarotCardData | null = row
    ? CARDS.find((c) => c.id === row.card_id) ?? null
    : fallbackCard;
  const reversed = row?.reversed ?? false;
  const interp =
    row && (locale === "zh" ? row.interp_zh : row.interp_en);
  const noteDate = row?.date ?? null;

  return (
    <>
      <header className="app-shell-header w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </header>

      <main className="flex-1 px-5 pb-20 mx-auto w-full max-w-[680px]">
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="pt-6 sm:pt-12"
        >
          <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-5">
            {t("daily.kicker")}
            {noteDate && (
              <span className="ml-3 opacity-60">
                · {formatDate(noteDate, locale)}
              </span>
            )}
          </p>

          <h1
            className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-10"
            style={{ fontSize: "clamp(1.8rem, 6vw, 2.6rem)" }}
          >
            {t("daily.title")}
          </h1>

          {!loaded ? (
            <LoadingStub />
          ) : card ? (
            <div className="flex flex-col sm:flex-row gap-8 sm:gap-10 items-start">
              <div className="shrink-0 self-center sm:self-start">
                <TarotCard
                  size="lg"
                  drawn={{
                    card,
                    reversed,
                    position: "present",
                  }}
                  flipped
                />
              </div>

              <div className="flex-1 pt-1">
                {interp ? (
                  <>
                    <div
                      className="letter-body text-[var(--color-paper)] whitespace-pre-line"
                      style={{
                        fontSize:
                          locale === "zh" ? "1.05rem" : "1.08rem",
                        lineHeight: locale === "zh" ? 1.9 : 1.75,
                      }}
                    >
                      {interp}
                    </div>
                  </>
                ) : (
                  <p className="font-label text-[10px] text-[var(--color-paper-faint)]">
                    {t("daily.fallback.notice")}
                  </p>
                )}

                <div className="mt-10 flex flex-col gap-4">
                  <Link
                    href="/reading/new"
                    className="font-label text-[10px] text-[var(--color-amber)] hover:text-[var(--color-paper)] transition-colors self-start"
                  >
                    {t("daily.cta")}
                  </Link>
                  <div className="border-t border-[var(--color-line)] pt-4">
                    <PushToggle />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState />
          )}
        </motion.section>
      </main>
    </>
  );
}

function LoadingStub() {
  return (
    <div className="flex gap-10 items-start animate-pulse" aria-hidden>
      <div
        className="w-[200px] h-[300px] rounded-[3px]"
        style={{ background: "var(--color-line)" }}
      />
      <div className="flex-1 space-y-3 pt-2">
        <div className="h-3 w-full" style={{ background: "var(--color-line)" }} />
        <div className="h-3 w-11/12" style={{ background: "var(--color-line)" }} />
        <div className="h-3 w-4/5" style={{ background: "var(--color-line)" }} />
        <div className="h-3 w-3/4" style={{ background: "var(--color-line)" }} />
      </div>
    </div>
  );
}

function EmptyState() {
  const { t } = useLocale();
  return (
    <div>
      <p
        className="font-display italic text-[var(--color-paper)] mb-3"
        style={{ fontSize: "1.4rem" }}
      >
        {t("daily.empty.title")}
      </p>
      <p
        className="text-[var(--color-paper-dim)] mb-8 max-w-[40ch]"
        style={{ fontSize: "1rem", lineHeight: 1.6 }}
      >
        {t("daily.empty.desc")}
      </p>
      <Link href="/reading/new" className="btn-ink">
        {t("daily.cta")}
      </Link>
    </div>
  );
}

function formatDate(iso: string, locale: string) {
  const d = new Date(iso + "T00:00:00Z");
  try {
    return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
      month: "long",
      day: "numeric",
    }).format(d);
  } catch {
    return iso;
  }
}
