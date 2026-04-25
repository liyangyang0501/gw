"use client";

import Link from "next/link";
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

  // Drop-cap split on the opening interpretation
  const { leadChar, rest } = useMemo(() => {
    if (!reading?.interpretation) return { leadChar: "", rest: "" };
    const first = reading.interpretation[0] ?? "";
    return { leadChar: first, rest: reading.interpretation.slice(1) };
  }, [reading?.interpretation]);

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
      <header className="w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </header>

      <main className="flex-1 px-5 pb-20 mx-auto w-full max-w-[720px]">
        <div className="pt-6 flex items-center justify-between">
          <Link
            href="/readings"
            className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
          >
            {t("readings.detail.back")}
          </Link>
          {reading && (
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="font-label text-[10px] text-[var(--color-amber)] hover:text-[var(--color-paper)] transition-colors"
            >
              {t("share.button")} ↗
            </button>
          )}
        </div>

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
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="pt-6"
          >
            {/* Echoed question */}
            <div className="mb-8 max-w-[55ch]">
              <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-2">
                {t("reading.asked")}
              </p>
              <p
                className="font-display italic text-[var(--color-paper-dim)]"
                style={{ fontSize: "1.1rem", lineHeight: 1.5 }}
              >
                &ldquo;{reading.question}&rdquo;
              </p>
            </div>

            {/* Cards (already flipped) */}
            <div className="flex justify-center sm:justify-between items-start gap-3 sm:gap-5 mb-14 flex-wrap">
              {reading.spread.map((d, i) => (
                <TarotCard
                  key={i}
                  drawn={d}
                  flipped
                  size="md"
                  showPositionLabel
                />
              ))}
            </div>

            {/* Opening reading */}
            {reading.interpretation && (
              <div className="max-w-[58ch] mx-auto">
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
                      <p
                        className="font-label text-[10px] tracking-[0.2em] uppercase text-[var(--color-paper-faint)]"
                      >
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
