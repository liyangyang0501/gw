"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { TarotCard } from "@/components/TarotCard";
import { useAuth } from "@/components/AuthProvider";
import { useLocale } from "@/components/LocaleProvider";
import { createClient } from "@/lib/supabase/client";
import { listReadings, type ReadingRow } from "@/lib/db/readings";
import { stripTruncationNote } from "@/lib/reading/truncation";

// History page rendered as a chronological journal: entries grouped
// under a date header, each entry showing the question (large pull
// quote), the three drawn cards as small thumbnails, and a faint
// excerpt from Luna's interpretation. Tapping an entry opens the full
// detail view at /readings/{id}.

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

  useEffect(() => {
    if ((!authLoading && user) || readings !== null) return;
    const timer = window.setTimeout(() => {
      setReadings((current) => current ?? []);
    }, authLoading ? 1800 : 0);
    return () => window.clearTimeout(timer);
  }, [authLoading, user, readings]);

  // Group rows by their local-date string. The DB returns rows ordered
  // newest-first, so reduce preserves that order across groups too.
  const groups = useMemo(() => {
    if (!readings) return [];
    const map = new Map<string, ReadingRow[]>();
    for (const r of readings) {
      const key = localDateKey(r.created_at);
      const list = map.get(key);
      if (list) list.push(r);
      else map.set(key, [r]);
    }
    return [...map.entries()].map(([key, items]) => ({ key, items }));
  }, [readings]);

  return (
    <>
      <header className="app-shell-header w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </header>

      <main className="journal-workspace journal-workspace--list">
        <section className="journal-list-main">
          <div className="journal-page-head">
            <p className="font-label text-[10px] text-[var(--color-amber)] mb-4">
              noctua archive
            </p>
            <h1 className="font-display italic text-[var(--color-paper)] leading-[1.05]">
              {t("readings.title")}
            </h1>
            <p className="text-[var(--color-paper-dim)]">
              {t("readings.subtitle")}
            </p>
          </div>

          <div className="journal-filter-row" aria-hidden>
            <div>⌕ <span>{locale === "zh" ? "搜索你的占卜记录" : "Search your journal"}</span></div>
            <div>◇ <span>{locale === "zh" ? "所有读者" : "All readers"}</span></div>
            <div>⌄ <span>{locale === "zh" ? "全部时间" : "All time"}</span></div>
          </div>

          <section className="journal-main">
            <div className="journal-main__head">
              <p className="font-label text-[10px] text-[var(--color-paper-faint)]">
                {locale === "zh" ? "每一次抽牌都会留在这里" : "Every reading you've drawn"}
              </p>
              <p className="font-label text-[10px] text-[var(--color-amber)]">
                {readings ? `${readings.length}` : "—"}
              </p>
            </div>
            <div className="journal-scroll">
              {readings === null ? (
                <ListSkeleton />
              ) : readings.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="space-y-10">
                  {groups.map((g) => (
                    <DayBlock key={g.key} dateKey={g.key} entries={g.items} locale={locale} />
                  ))}
                </div>
              )}
            </div>
          </section>
        </section>

        <JournalSideRail readings={readings} locale={locale} />
      </main>
    </>
  );
}

function JournalSideRail({
  readings,
  locale,
}: {
  readings: ReadingRow[] | null;
  locale: string;
}) {
  const latest = readings?.[0] ?? null;
  return (
    <aside className="journal-side-rail">
      <section className="journal-luna-card">
        <p className="font-display italic">Tonight&apos;s reader</p>
        <div className="journal-luna-card__body">
          <div className="journal-luna-card__lamp" aria-hidden />
          <Image
            src="/readers/luna.jpg"
            alt="Luna"
            width={180}
            height={225}
            className="journal-luna-card__portrait"
          />
        </div>
        <h2 className="font-display italic">Luna</h2>
        <Link href="/reading/new" className="btn-ghost">
          Stay with Luna
        </Link>
      </section>

      <section className="journal-stat-card">
        <p className="font-display italic">Daily reading</p>
        <div><strong>3</strong><span>/ 10</span></div>
        <p>{locale === "zh" ? "readings used" : "readings used"}</p>
        <em>{locale === "zh" ? "Resets in 6 days" : "Resets in 6 days"}</em>
      </section>

      <section className="journal-note-card">
        <p className="font-display italic">Three cards.<br />One question.<br />Right now.</p>
        <span>{latest ? `“${truncate(latest.question, 58)}”` : "Keep coming back to what matters."}</span>
      </section>
    </aside>
  );
}

function DayBlock({
  dateKey,
  entries,
  locale,
}: {
  dateKey: string;
  entries: ReadingRow[];
  locale: string;
}) {
  return (
    <section>
      <DayHeader dateKey={dateKey} locale={locale} />
      <div className="space-y-8">
        {entries.map((r, i) => (
          <Entry key={r.id} reading={r} locale={locale} index={i} />
        ))}
      </div>
    </section>
  );
}

function DayHeader({ dateKey, locale }: { dateKey: string; locale: string }) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const fmt = new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    month: "long",
    day: "numeric",
    weekday: "long",
  });
  return (
    <div className="flex items-baseline gap-3 mb-7">
      <p
        className="font-display italic text-[var(--color-paper)]"
        style={{ fontSize: "1.15rem" }}
      >
        {fmt.format(date)}
      </p>
      <div
        className="flex-1 h-[1px]"
        style={{ background: "var(--color-line)" }}
        aria-hidden
      />
    </div>
  );
}

function Entry({
  reading,
  locale,
  index,
}: {
  reading: ReadingRow;
  locale: string;
  index: number;
}) {
  const time = formatTime(reading.created_at, locale);
  const excerpt = makeExcerpt(reading.interpretation, locale === "zh" ? 64 : 90);

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.32) }}
      className="journal-entry"
    >
      <Link href={`/readings/${reading.id}`} className="block group">
        <p className="journal-entry__time font-label text-[10px] tracking-[0.15em] text-[var(--color-paper-faint)] mb-3">
          {time}
        </p>

        <p
          className="journal-entry__question font-display italic text-[var(--color-paper)] group-hover:text-[var(--color-amber)] transition-colors mb-5"
          style={{ fontSize: "clamp(1.15rem, 4.2vw, 1.5rem)", lineHeight: 1.4 }}
        >
          &ldquo;{truncate(reading.question, 120)}&rdquo;
        </p>

        <div className="journal-entry__cards flex items-end gap-3 mb-5 flex-wrap">
          {reading.spread.map((d, i) => (
            <div key={i} className={`journal-entry__card journal-entry__card--${i + 1}`}>
              <TarotCard
                drawn={d}
                flipped
                staticFace
                size="sm"
              />
            </div>
          ))}
        </div>

        {excerpt && (
          <p
            className="journal-entry__excerpt text-[var(--color-paper-dim)] mb-3"
            style={{
              fontSize: locale === "zh" ? "0.95rem" : "1rem",
              lineHeight: 1.6,
              fontFamily:
                locale === "zh" ? "var(--font-hand)" : "var(--font-body)",
              fontStyle: locale === "zh" ? "normal" : "italic",
            }}
          >
            {excerpt}
          </p>
        )}
      </Link>
    </motion.article>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-16" aria-hidden>
      {[0, 1].map((i) => (
        <section key={i} className="animate-pulse">
          <div
            className="h-3 w-32 mb-7"
            style={{ background: "var(--color-line)" }}
          />
          <div
            className="h-2 w-16 mb-4"
            style={{ background: "var(--color-line)" }}
          />
          <div
            className="h-5 w-full mb-2"
            style={{ background: "var(--color-line)" }}
          />
          <div
            className="h-5 w-3/4 mb-5"
            style={{ background: "var(--color-line)" }}
          />
          <div className="flex gap-3 mb-5">
            {[0, 1, 2].map((j) => (
              <div
                key={j}
                className="w-[96px] h-[144px]"
                style={{ background: "var(--color-line)" }}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function EmptyState() {
  const { t } = useLocale();
  return (
    <div className="pt-2">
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

// Helpers ---------------------------------------------------------------

function truncate(s: string, max: number) {
  if (s.length <= max) return s;
  return s.slice(0, max - 1) + "…";
}

// Strip Luna's pause note before excerpting so a truncated reading
// doesn't show "(Luna paused…)" as the preview line — that's noise here.
// Then take the first short clause for the diary excerpt; aim for the
// flavor of a journal margin rather than a content summary.
function makeExcerpt(interp: string | null, max: number): string | null {
  if (!interp) return null;
  const cleaned = stripTruncationNote(interp).trim();
  if (!cleaned) return null;
  // First paragraph, single-line, no leading drop-cap weirdness.
  const firstPara = cleaned.split(/\n+/)[0]?.trim() ?? "";
  return truncate(firstPara, max);
}

function localDateKey(iso: string): string {
  const d = new Date(iso);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatTime(iso: string, locale: string) {
  const d = new Date(iso);
  try {
    return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: locale !== "zh",
    }).format(d);
  } catch {
    return d.toLocaleTimeString();
  }
}
