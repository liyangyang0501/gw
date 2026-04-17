"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { useAuth } from "@/components/AuthProvider";
import { useLocale } from "@/components/LocaleProvider";
import { createClient } from "@/lib/supabase/client";
import { listReadings, type ReadingRow } from "@/lib/db/readings";
import { cardName } from "@/lib/tarot";

export default function ReadingsListPage() {
  const { t, locale } = useLocale();
  const { user, loading: authLoading } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [readings, setReadings] = useState<ReadingRow[] | null>(null);

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;
    listReadings(supabase, user.id).then((rows) => {
      if (!cancelled) setReadings(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, supabase]);

  return (
    <>
      <header className="w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </header>

      <main className="flex-1 px-5 pb-20 mx-auto w-full max-w-[720px]">
        <div className="pt-6 sm:pt-12">
          <h1
            className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-10"
            style={{ fontSize: "clamp(1.8rem, 6vw, 2.6rem)" }}
          >
            {t("readings.title")}
          </h1>

          {readings === null ? (
            <ListSkeleton />
          ) : readings.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="space-y-6">
              {readings.map((r, i) => (
                <motion.li
                  key={r.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.04 }}
                >
                  <Link
                    href={`/readings/${r.id}`}
                    className="block border border-[var(--color-line)] hover:border-[var(--color-amber-deep)] transition-colors rounded-[2px] p-5"
                  >
                    <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                      <p className="font-label text-[9px] text-[var(--color-paper-faint)]">
                        {formatDate(r.created_at, locale)}
                      </p>
                      <p className="font-label text-[9px] text-[var(--color-paper-faint)]">
                        {r.spread
                          .map((d) => cardName(d.card, locale))
                          .join(" · ")}
                      </p>
                    </div>
                    <p
                      className="font-display italic text-[var(--color-paper)]"
                      style={{ fontSize: "1.1rem", lineHeight: 1.45 }}
                    >
                      &ldquo;{truncate(r.question, 80)}&rdquo;
                    </p>
                  </Link>
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </>
  );
}

function ListSkeleton() {
  return (
    <ul className="space-y-6" aria-hidden>
      {[0, 1, 2].map((i) => (
        <li
          key={i}
          className="border border-[var(--color-line)] rounded-[2px] p-5 animate-pulse"
          style={{ animationDelay: `${i * 150}ms` }}
        >
          <div
            className="h-2 w-32 mb-4"
            style={{ background: "var(--color-line)" }}
          />
          <div
            className="h-4 w-full mb-2"
            style={{ background: "var(--color-line)" }}
          />
          <div
            className="h-4 w-2/3"
            style={{ background: "var(--color-line)" }}
          />
        </li>
      ))}
    </ul>
  );
}

function EmptyState() {
  const { t } = useLocale();
  return (
    <div className="pt-6">
      <p
        className="text-[var(--color-paper-dim)] mb-8 max-w-[40ch]"
        style={{ fontSize: "1.05rem", lineHeight: 1.6 }}
      >
        {t("readings.empty.title")}
      </p>
      <Link href="/reading/new" className="btn-ink">
        {t("readings.empty.cta")}
      </Link>
    </div>
  );
}

function truncate(s: string, max: number) {
  if (s.length <= max) return s;
  return s.slice(0, max - 1) + "…";
}

function formatDate(iso: string, locale: string) {
  const d = new Date(iso);
  try {
    return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: locale !== "zh",
    }).format(d);
  } catch {
    return d.toLocaleString();
  }
}
