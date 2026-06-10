"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { TarotCard } from "@/components/TarotCard";
import { ShareSheet } from "@/components/ShareSheet";
import { useAuth } from "@/components/AuthProvider";
import { useLocale } from "@/components/LocaleProvider";
import { createClient } from "@/lib/supabase/client";
import {
  getReading,
  listMessages,
  finalizeReading,
  type ReadingRow,
  type MessageRow,
} from "@/lib/db/readings";
import { isTruncated, stripTruncationNote } from "@/lib/reading/truncation";

export default function ReadingDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { t, locale } = useLocale();
  const { user, loading: authLoading } = useAuth();
  const supabase = useMemo(() => createClient(), []);

  const [reading, setReading] = useState<ReadingRow | null>(null);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [continuing, setContinuing] = useState(false);

  useEffect(() => {
    if (authLoading || !user || !id) return;
    let cancelled = false;

    (async () => {
      const r = await getReading(supabase, id);
      if (cancelled) return;
      if (!r) {
        setNotFound(true);
        return;
      }
      setReading(r);
      const msgs = await listMessages(supabase, id);
      if (!cancelled) setMessages(msgs);
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, id, supabase]);

  const interpretation = reading?.interpretation ?? "";
  const leadChar = interpretation[0] ?? "";
  const rest = interpretation.slice(1);

  const canContinue =
    !!reading?.interpretation &&
    !continuing &&
    isTruncated(reading.interpretation);

  // Same continuation flow as the active reading flow — strip the pause
  // note, stream onto the end, persist the merged text. Updates local
  // state in place so the user sees the rest of the reading without a
  // page reload.
  async function onContinue() {
    if (!reading || continuing) return;
    const base = stripTruncationNote(reading.interpretation ?? "");
    setContinuing(true);
    setReading({ ...reading, interpretation: base });

    try {
      const res = await fetch("/api/reading/continue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reading_id: reading.id }),
      });
      if (!res.ok || !res.body) {
        // Restore so the button reappears.
        setReading((prev) =>
          prev ? { ...prev, interpretation: prev.interpretation } : prev,
        );
        return;
      }
      const r = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = base;
      for (;;) {
        const { value, done } = await r.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setReading((prev) => (prev ? { ...prev, interpretation: acc } : prev));
      }
      finalizeReading(supabase, reading.id, acc);
    } finally {
      setContinuing(false);
    }
  }

  return (
    <>
      <header className="app-shell-header w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </header>

      <main className="journal-workspace journal-workspace--detail">
        <section className="reading-record-main">
          <Link
            href="/readings"
            className="font-label text-[10px] text-[var(--color-amber)] hover:text-[var(--color-paper)] transition-colors"
          >
            ← {t("readings.detail.back")}
          </Link>

          {notFound ? (
            <div className="pt-12">
              <p className="text-[var(--color-paper-dim)]">
                404 — {t("readings.detail.back")}
              </p>
            </div>
          ) : reading === null ? (
            <DetailSkeleton />
          ) : (
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="reading-detail-grid"
            >
              <div className="reading-record-meta font-label">
                Three cards ·{" "}
                {new Date(reading.created_at).toLocaleDateString(
                  locale === "zh" ? "zh-CN" : "en-US",
                )}
              </div>

              <section className="reading-detail-spread-panel">
                <div className="reading-detail-question">
                  <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-3">
                    {t("reading.asked")}
                  </p>
                  <p className="font-display italic text-[var(--color-amber)]">
                    &ldquo;{reading.question}&rdquo;
                  </p>
                </div>

                <div className="reading-detail-cards">
                  {reading.spread.map((d, i) => (
                    <div
                      key={i}
                      className={`reading-detail-card reading-detail-card--${i + 1}`}
                    >
                      <TarotCard
                        drawn={d}
                        flipped
                        size="md"
                        showPositionLabel
                        staticFace
                      />
                    </div>
                  ))}
                </div>

                <div className="reading-result__reader-rule" aria-hidden>
                  <span />
                  <strong>{t("reading.luna")}</strong>
                  <span />
                </div>
              </section>

              {reading.interpretation && (
                <div className="reading-detail-letter">
                  <div className="flex items-center gap-4 mb-6">
                    <div
                      className="h-[1px] flex-1"
                      style={{ background: "var(--color-line)" }}
                      aria-hidden
                    />
                    <p
                      className="font-display italic"
                      style={{
                        color: "var(--color-amber)",
                        fontSize: "1rem",
                      }}
                    >
                      {t("reading.luna")}
                    </p>
                    <div
                      className="h-[1px] flex-1"
                      style={{ background: "var(--color-line)" }}
                      aria-hidden
                    />
                  </div>

                <div
                  className="letter-body text-[var(--color-paper)] whitespace-pre-line"
                  style={{
                    fontSize: locale === "zh" ? "1.08rem" : "1.12rem",
                    lineHeight: locale === "zh" ? 1.95 : 1.8,
                  }}
                >
                  {leadChar && <span className="dropcap">{leadChar}</span>}
                  {rest}
                  {continuing && (
                    <span className="inline-block w-[0.45em] h-[1.1em] ml-[0.1em] align-[-0.2em] bg-[var(--color-amber)] animate-pulse" />
                  )}
                </div>

                {canContinue && (
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => void onContinue()}
                      className="font-label text-[10px] tracking-[0.12em] text-[var(--color-amber)] hover:text-[var(--color-paper)] transition-colors"
                    >
                      {t("reading.continue.cta")}
                    </button>
                  </div>
                )}
                {continuing && (
                  <p className="mt-4 font-label text-[10px] text-[var(--color-paper-faint)]">
                    {t("reading.continue.streaming")}
                  </p>
                )}

                {/* Follow-up transcript — ornamented break so the
                    journal's "opening reading" page closes before the
                    chat picks up. Avoids the old hairline-divider feel
                    where transcripts ran straight into the body. */}
                  {messages.length > 0 && (
                    <div className="mt-16">
                      <div className="flex items-center gap-4 mb-10">
                        <div
                          className="h-[1px] flex-1"
                          style={{ background: "var(--color-line)" }}
                          aria-hidden
                        />
                        <p className="font-label text-[10px] tracking-[0.2em] uppercase text-[var(--color-paper-faint)]">
                          {t("readings.detail.followup")}
                        </p>
                        <div
                          className="h-[1px] flex-1"
                          style={{ background: "var(--color-line)" }}
                          aria-hidden
                        />
                      </div>
                      <div className="space-y-8">
                        {messages.map((m) => (
                          <div key={m.id}>
                            <p
                              className="font-label text-[10px] mb-2"
                              style={{
                                color:
                                  m.role === "user"
                                    ? "var(--color-paper-faint)"
                                    : "var(--color-amber)",
                              }}
                            >
                              {m.role === "user"
                                ? t("reading.asked")
                                : t("reading.luna")}
                            </p>
                            {m.role === "user" ? (
                              <p
                                className="font-display italic text-[var(--color-paper-dim)] whitespace-pre-line"
                                style={{ fontSize: "1.05rem", lineHeight: 1.55 }}
                              >
                                &ldquo;{m.content}&rdquo;
                              </p>
                            ) : (
                              <div
                                className="text-[var(--color-paper)] whitespace-pre-line"
                                style={{
                                  fontSize:
                                    locale === "zh" ? "1.02rem" : "1.06rem",
                                  lineHeight: locale === "zh" ? 1.85 : 1.7,
                                  fontFamily:
                                    locale === "zh"
                                      ? "var(--font-hand)"
                                      : "var(--font-body)",
                                  fontStyle:
                                    locale === "zh" ? "normal" : "italic",
                                }}
                              >
                                {m.content}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </section>

        <ReadingDetailSide
          reading={reading}
          canShare={!!reading}
          onShare={() => setShareOpen(true)}
        />
      </main>

      {id && (
        <ShareSheet
          readingId={id}
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          source="detail_page"
        />
      )}
    </>
  );
}

function ReadingDetailSide({
  reading,
  canShare,
  onShare,
}: {
  reading: ReadingRow | null;
  canShare: boolean;
  onShare: () => void;
}) {
  return (
    <aside className="reading-detail-side">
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
        <Link href="/chat" className="btn-ink">
          Stay with Luna
        </Link>
      </section>

      <section className="journal-stat-card">
        <p className="font-display italic">Daily reading</p>
        <div><strong>3</strong><span>/ 10</span></div>
        <p>readings used</p>
        <em>Resets in 6 days</em>
      </section>

      <section className="reading-detail-actions">
        <Link href="/chat" className="btn-ink">
          Stay with Luna
        </Link>
        <button type="button" onClick={onShare} disabled={!canShare} className="btn-ghost">
          Share
        </button>
      </section>

      {reading ? (
        <p className="reading-detail-side__quote">
          “{reading.question}”
        </p>
      ) : null}
    </aside>
  );
}

function DetailSkeleton() {
  return (
    <div className="pt-12 animate-pulse" aria-hidden>
      <div
        className="h-3 w-20 mb-4"
        style={{ background: "var(--color-line)" }}
      />
      <div
        className="h-6 w-full max-w-md mb-10"
        style={{ background: "var(--color-line)" }}
      />
      <div className="flex gap-5 mb-10">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-[210px] w-[140px]"
            style={{ background: "var(--color-line)" }}
          />
        ))}
      </div>
      <div
        className="h-3 w-full mb-2"
        style={{ background: "var(--color-line)" }}
      />
      <div
        className="h-3 w-4/5 mb-2"
        style={{ background: "var(--color-line)" }}
      />
      <div
        className="h-3 w-3/4"
        style={{ background: "var(--color-line)" }}
      />
    </div>
  );
}
