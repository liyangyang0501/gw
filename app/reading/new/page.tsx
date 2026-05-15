"use client";

import Link from "next/link";
import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { TarotCard } from "@/components/TarotCard";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { useLocale } from "@/components/LocaleProvider";
import { drawThree, type DrawnCard } from "@/lib/tarot";
import type { Locale, TKey } from "@/lib/i18n";
import { WAITING_MESSAGES } from "@/lib/i18n";
import { useAuth } from "@/components/AuthProvider";
import { InstallPrompt } from "@/components/InstallPrompt";
import { ShareSheet } from "@/components/ShareSheet";
import { createClient } from "@/lib/supabase/client";
import {
  createReading,
  finalizeReading,
  retellReading,
} from "@/lib/db/readings";
import { isTruncated, stripTruncationNote } from "@/lib/reading/truncation";
import {
  READING_DAILY_LIMIT,
  isOwnerEmail,
  getTodayReadings,
} from "@/lib/db/quota";
import { DEFAULT_CHARACTER_ID } from "@/lib/characters";
import { QuotaModal } from "@/components/QuotaModal";
import { track, spreadProps } from "@/lib/analytics";

type Phase = "compose" | "shuffling" | "revealing" | "reading";

export default function NewReading() {
  const { t, locale } = useLocale();
  const { user, loading: authLoading } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  // The DB id of the current reading row. Set when `handleBegin` inserts
  // a pending row; used by the finalize / retell / message writes below.
  const readingIdRef = useRef<string | null>(null);

  const [phase, setPhase] = useState<Phase>("compose");
  const [question, setQuestion] = useState("");
  const [spread, setSpread] = useState<DrawnCard[] | null>(null);
  const [flipped, setFlipped] = useState<boolean[]>([false, false, false]);
  const [interpText, setInterpText] = useState("");
  const [textComplete, setTextComplete] = useState(false);
  // True while /api/reading/continue is streaming. Disables the
  // "let Luna keep going" button so it can't fire twice.
  const [continuing, setContinuing] = useState(false);
  // Locale the current reading was generated in (null until first fetch kicks off).
  // Diverges from `locale` when the user switches language after the reading is done,
  // which is how we know whether to offer a re-tell.
  const [readingLocale, setReadingLocale] = useState<Locale | null>(null);
  // Once the first reading completes, fire the install prompt.
  // `triggered` stays true for the rest of this page lifetime; the
  // InstallPrompt itself decides whether to render (eligibility, dismissal,
  // standalone detection).
  const [installPromptTriggered, setInstallPromptTriggered] = useState(false);
  // Readings started today (counted server-side). UI uses this for the
  // "tonight · X/3 left" counter; the server still enforces the cap
  // authoritatively.
  const [readingsUsed, setReadingsUsed] = useState<number | null>(null);
  const [quotaModalOpen, setQuotaModalOpen] = useState(false);
  // Controls the share bottom sheet.
  const [shareOpen, setShareOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Also gate on `user` so we don't start a reading before the anonymous
  // session is ready — the DB insert would fail RLS without a user_id.
  const canSubmit = question.trim().length > 5 && !!user && !authLoading;

  // Load today's usage count once auth is ready so the compose UI can
  // show "X/3 left". Only fires on the compose phase so we don't re-
  // query during the reading flow.
  useEffect(() => {
    if (authLoading || !user || phase !== "compose") return;
    let cancelled = false;
    (async () => {
      const used = await getTodayReadings(supabase, user.id, DEFAULT_CHARACTER_ID);
      if (!cancelled) setReadingsUsed(used);
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, supabase, phase]);

  async function handleBegin() {
    if (!canSubmit || !user) return;

    // Client-side quota gate. Server enforces authoritatively, but we
    // block before the shuffling animation so the user isn't teased
    // with a fake reading start that then 429s. Owner emails bypass,
    // matching the server-side bypass.
    const ownerBypass = isOwnerEmail(user.email);
    if (
      !ownerBypass &&
      readingsUsed !== null &&
      readingsUsed >= READING_DAILY_LIMIT
    ) {
      track("quota_reached", { surface: "reading" });
      setQuotaModalOpen(true);
      return;
    }

    const drawn = drawThree();
    const q = question.trim();

    track("reading_started", { locale, question_length: q.length });

    setSpread(drawn);
    setReadingLocale(null); // new reading will use current locale when it fires
    setInterpText("");
    setTextComplete(false);
    readingIdRef.current = null;
    hasOpeningRef.current = false;
    setShareOpen(false);
    setPhase("shuffling");
    // Optimistic increment — row insert below will succeed under normal
    // conditions, and we want the counter to match reality immediately.
    setReadingsUsed((n) => (n ?? 0) + 1);

    // Persist the pending reading row in the background. Don't block the
    // UI on this — if it fails, the reading still works; it just won't
    // end up in history.
    createReading(supabase, {
      user_id: user.id,
      question: q,
      spread: drawn,
      locale,
    }).then((id) => {
      readingIdRef.current = id;
    });
  }

  function handleRetell() {
    // Same question, same cards — just ask again in the current locale.
    // Retell rewrites the OPENING reading; the follow-up chat is reset too
    // since the new opening is a different voice/length and any prior
    // follow-ups were written against the old version.
    if (readingLocale && readingLocale !== locale) {
      track("retell_used", { from_locale: readingLocale, to_locale: locale });
    }
    setInterpText("");
    setTextComplete(false);
    setReadingLocale(locale); // triggers the fetch effect
  }

  // Phase transitions
  useEffect(() => {
    if (phase === "shuffling") {
      const t = setTimeout(() => setPhase("revealing"), 1600);
      return () => clearTimeout(t);
    }
    if (phase === "revealing") {
      const timers = [
        setTimeout(() => setFlipped((f) => [true, f[1], f[2]]), 500),
        setTimeout(() => setFlipped((f) => [f[0], true, f[2]]), 1300),
        setTimeout(() => setFlipped((f) => [f[0], f[1], true]), 2100),
        setTimeout(() => setPhase("reading"), 3100),
      ];
      return () => timers.forEach(clearTimeout);
    }
  }, [phase]);

  // When the opening reading finishes for the first time in this session,
  // wait a beat (so the user can read the closing line) and surface the
  // install prompt. Only fires once.
  useEffect(() => {
    if (!textComplete || installPromptTriggered) return;
    const t = setTimeout(() => setInstallPromptTriggered(true), 4500);
    return () => clearTimeout(t);
  }, [textComplete, installPromptTriggered]);

  // On first entering "reading" phase, lock the reading's locale to current.
  // After that, changing `locale` doesn't trigger a new fetch — user has to opt in
  // via the "re-tell" button (which sets readingLocale = locale).
  useEffect(() => {
    if (phase === "reading" && readingLocale === null) {
      setReadingLocale(locale);
    }
  }, [phase, locale, readingLocale]);

  // Stream Luna's interpretation from the server.
  // Fires when phase becomes "reading" and readingLocale is set, or when
  // readingLocale changes (user requested a re-tell in a different language).
  //
  // `isRetell` is inferred from readingLocale changing after we already have
  // interpretation text (or after textComplete previously went true). We
  // track it via a ref so the effect doesn't need to re-read stale state.
  const hasOpeningRef = useRef(false);
  useEffect(() => {
    if (phase !== "reading" || !spread || readingLocale === null) return;
    const wasRetell = hasOpeningRef.current;
    const ac = new AbortController();
    const streamStarted = Date.now();
    (async () => {
      try {
        const res = await fetch("/api/reading", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, spread, locale: readingLocale }),
          signal: ac.signal,
        });
        if (res.status === 429) {
          // Server-side quota wall — the client-side check must have
          // been out of sync. Bounce the user back to compose and show
          // the paywall modal.
          track("quota_reached", { surface: "reading" });
          setQuotaModalOpen(true);
          setPhase("compose");
          return;
        }
        if (!res.ok || !res.body) {
          setInterpText(t("reading.error.network"));
          setTextComplete(true);
          track("reading_failed", { locale: readingLocale, reason: "network" });
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          setInterpText(acc);
        }
        setTextComplete(true);
        hasOpeningRef.current = true;

        track("reading_completed", {
          locale: readingLocale,
          interpretation_length: acc.length,
          stream_duration_ms: Date.now() - streamStarted,
          ...spreadProps(spread),
        });

        // Persist to Supabase. Retell overwrites + clears messages;
        // first-time completion finalizes the pending row.
        const rid = readingIdRef.current;
        if (rid) {
          if (wasRetell) {
            retellReading(supabase, rid, acc, readingLocale);
          } else {
            finalizeReading(supabase, rid, acc);
          }
        }
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        setInterpText(t("reading.error.interrupted"));
        setTextComplete(true);
        track("reading_failed", {
          locale: readingLocale,
          reason: "interrupted",
        });
      }
    })();
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, spread, question, readingLocale]);

  // Truncated reading recovery — request a continuation from
  // /api/reading/continue. Strips the soft pause note from the current
  // interpretation, then streams the continuation onto the end. On
  // completion we finalize the row again so the merged text is what
  // future visits to /readings/{id} see.
  async function onContinue() {
    const rid = readingIdRef.current;
    if (!rid || continuing || !textComplete) return;

    const base = stripTruncationNote(interpText);
    setContinuing(true);
    setInterpText(base);
    setTextComplete(false);

    const startedAt = Date.now();
    try {
      const res = await fetch("/api/reading/continue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reading_id: rid }),
      });
      if (res.status === 429) {
        track("quota_reached", { surface: "reading" });
        setQuotaModalOpen(true);
        // Restore the original (with pause note) so the button reappears.
        setInterpText((prev) => prev || interpText);
        setTextComplete(true);
        return;
      }
      if (!res.ok || !res.body) {
        setInterpText(base + "\n\n" + t("reading.error.network"));
        setTextComplete(true);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = base;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setInterpText(acc);
      }
      setTextComplete(true);
      finalizeReading(supabase, rid, acc);
      track("reading_continued", {
        locale: readingLocale,
        added_length: acc.length - base.length,
        stream_duration_ms: Date.now() - startedAt,
      });
    } catch {
      setInterpText(base + "\n\n" + t("reading.error.interrupted"));
      setTextComplete(true);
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
        <AnimatePresence mode="wait">
          {phase === "compose" && (
            <ComposeView
              key="compose"
              question={question}
              setQuestion={setQuestion}
              canSubmit={canSubmit}
              onBegin={handleBegin}
              textareaRef={textareaRef}
              readingsUsed={readingsUsed}
              isOwner={user ? isOwnerEmail(user.email) : false}
            />
          )}

          {phase === "shuffling" && <ShufflingView key="shuffling" />}

          {(phase === "revealing" || phase === "reading") && spread && (
            <ReadingView
              key="reading"
              phase={phase}
              question={question}
              spread={spread}
              flipped={flipped}
              interpText={interpText}
              streaming={phase === "reading" && !textComplete}
              complete={textComplete}
              continuing={continuing}
              locale={locale}
              readingLocale={readingLocale}
              onRetell={handleRetell}
              onContinue={onContinue}
              onShare={() => setShareOpen(true)}
            />
          )}
        </AnimatePresence>
      </main>

      <InstallPrompt triggered={installPromptTriggered} />
      {readingIdRef.current && (
        <ShareSheet
          readingId={readingIdRef.current}
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          source="reading_flow"
        />
      )}

      <QuotaModal
        open={quotaModalOpen}
        surface="reading"
        onClose={() => setQuotaModalOpen(false)}
      />
    </>
  );
}

// ────────────────────────────────────────────────────────────────
// COMPOSE
// ────────────────────────────────────────────────────────────────
function ComposeView({
  question,
  setQuestion,
  canSubmit,
  onBegin,
  textareaRef,
  readingsUsed,
  isOwner,
}: {
  question: string;
  setQuestion: (v: string) => void;
  canSubmit: boolean;
  onBegin: () => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  readingsUsed: number | null;
  isOwner: boolean;
}) {
  const { t, locale } = useLocale();
  const fallback = useMemo(
    () => [t("compose.example.1"), t("compose.example.2"), t("compose.example.3")],
    [t],
  );
  // Examples are LLM-generated server-side and edge-cached for an hour.
  // `null` = still fetching → show the loading skeleton in render.
  // Anything else (LLM payload or fallback) renders as real chips.
  // Showing the i18n fallback up front before the fetch resolves felt
  // like a bait-and-switch (real human strings, then a flicker to
  // different ones); a brief loading state is the honest UX.
  const [examples, setExamples] = useState<string[] | null>(null);
  useEffect(() => {
    const ac = new AbortController();
    setExamples(null);
    fetch(`/api/reading/examples?locale=${locale}`, { signal: ac.signal })
      .then((r) => r.json())
      .then((d: { examples?: unknown }) => {
        if (
          Array.isArray(d.examples) &&
          d.examples.length >= 3 &&
          d.examples.every((s) => typeof s === "string" && s.trim().length > 0)
        ) {
          setExamples((d.examples as string[]).slice(0, 3));
        } else {
          setExamples(fallback);
        }
      })
      .catch((err) => {
        // Abort is expected on locale change / unmount — don't fall back
        // because the next request will resolve and a fallback flicker
        // here would look broken.
        if ((err as { name?: string })?.name === "AbortError") return;
        setExamples(fallback);
      });
    return () => ac.abort();
  }, [locale, fallback]);
  // Derive a friendly "X/3 left" string. On the last one (remaining=1) we
  // swap in a heavier nudge — scarcity makes the single remaining draw
  // feel like it's worth holding. Owners bypass the quota entirely, so
  // we don't show a counter for them — it would just say "0/3" forever
  // even though every attempt works.
  const remaining = readingsUsed === null ? null : Math.max(0, READING_DAILY_LIMIT - readingsUsed);
  const counterText = isOwner
    ? null
    : remaining === null
      ? null
      : remaining === 1
        ? t("quota.reading.last")
        : t("quota.reading.remaining").replace("{n}", String(remaining));
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="pt-6 sm:pt-12"
    >
      <div className="flex items-baseline justify-between gap-4 flex-wrap mb-5">
        <p className="font-label text-[10px] text-[var(--color-paper-faint)]">
          {t("compose.kicker")}
        </p>
        {counterText && (
          <p
            className="font-label text-[9px]"
            style={{
              color:
                remaining === 1
                  ? "var(--color-amber)"
                  : "var(--color-paper-faint)",
            }}
          >
            {counterText}
          </p>
        )}
      </div>
      <h1
        className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-4"
        style={{ fontSize: "clamp(2rem, 8vw, 3.4rem)" }}
      >
        {t("compose.h1.line1")}
        <br />
        <span style={{ color: "var(--color-amber)" }}>
          {t("compose.h1.line2")}
        </span>
      </h1>
      <p
        className="text-[var(--color-paper-dim)] mb-8 max-w-[40ch]"
        style={{ fontSize: "1.05rem", lineHeight: 1.6 }}
      >
        {t("compose.intro")}
      </p>

      <textarea
        ref={textareaRef}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={(e) => {
          // Enter submits (matches /chat + modern messaging apps).
          // Shift+Enter and the IME composition state still let users
          // type newlines / commit Chinese input without accidentally
          // firing the reading. `isComposing` guards against
          // finalizing pinyin/IME candidates triggering submit.
          if (
            e.key === "Enter" &&
            !e.shiftKey &&
            !e.nativeEvent.isComposing &&
            canSubmit
          ) {
            e.preventDefault();
            onBegin();
          }
        }}
        placeholder={t("compose.placeholder")}
        className="journal-input"
        rows={5}
        autoFocus
      />

      <div className="mt-6">
        <p className="font-label text-[9px] text-[var(--color-paper-faint)] mb-3">
          {t("compose.borrow")}
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          {examples === null
            ? // Loading state — three skeleton chips with a staggered
              // amber dot wave. Same border/padding as the real chips so
              // layout doesn't jump much when content lands.
              [0, 1, 2].map((i) => (
                <div
                  key={i}
                  aria-label="loading"
                  aria-busy="true"
                  className="flex-1 px-3 border border-[var(--color-line)] rounded-[2px] flex items-center justify-center"
                  style={{ minHeight: "2.6rem" }}
                >
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((j) => (
                      <motion.span
                        key={j}
                        className="inline-block w-[4px] h-[4px] rounded-full"
                        style={{ background: "var(--color-amber)" }}
                        animate={{ opacity: [0.2, 0.9, 0.2] }}
                        transition={{
                          duration: 1.4,
                          repeat: Infinity,
                          // Diagonal wave: each chip's dots offset from the
                          // previous chip's, each dot offset from the prior.
                          delay: i * 0.18 + j * 0.18,
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))
            : examples.map((ex) => (
            <button
              key={ex}
              onClick={() => {
                setQuestion(ex);
                textareaRef.current?.focus();
              }}
              className="text-left px-3 py-2 border border-[var(--color-line)] hover:border-[var(--color-amber-deep)] transition-colors rounded-[2px] text-[0.9rem] italic text-[var(--color-paper-dim)] hover:text-[var(--color-paper)]"
              style={{ fontFamily: "var(--font-body)" }}
            >
              &ldquo;{ex}&rdquo;
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 flex items-center gap-4 flex-wrap">
        <span className="font-label text-[10px] text-[var(--color-paper-faint)]">
          {t("compose.ppp")}
        </span>
        <button
          onClick={onBegin}
          disabled={!canSubmit}
          className="btn-ink ml-auto"
        >
          {t("compose.cta")}
        </button>
      </div>
    </motion.div>
  );
}

// ────────────────────────────────────────────────────────────────
// SHUFFLING
// ────────────────────────────────────────────────────────────────
function ShufflingView() {
  const { t } = useLocale();
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-[60vh] flex flex-col items-center justify-center gap-10"
    >
      <div className="relative" style={{ width: 140, height: 210 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className="absolute inset-0"
            initial={{ x: 0, y: 0, rotate: 0 }}
            animate={{
              x: [0, i % 2 === 0 ? -10 : 10, 0, i % 2 === 0 ? 14 : -14, 0],
              y: [0, -4, 0, -2, 0],
              rotate: [0, i % 2 === 0 ? -3 : 3, 0, i % 2 === 0 ? 4 : -4, 0],
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.08,
            }}
          >
            <TarotCard size="md" />
          </motion.div>
        ))}
      </div>
      <motion.p
        className="font-display italic text-[var(--color-paper-dim)]"
        style={{ fontSize: "1.2rem" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0.6] }}
        transition={{ duration: 1.6, times: [0, 0.2, 0.7, 1] }}
      >
        {t("shuffling.text")}
      </motion.p>
    </motion.div>
  );
}

// ────────────────────────────────────────────────────────────────
// READING (reveal + interpretation, handwriting-letter feel)
// ────────────────────────────────────────────────────────────────
function ReadingView({
  phase,
  question,
  spread,
  flipped,
  interpText,
  streaming,
  complete,
  continuing,
  locale,
  readingLocale,
  onRetell,
  onContinue,
  onShare,
}: {
  phase: Phase;
  question: string;
  spread: DrawnCard[];
  flipped: boolean[];
  interpText: string;
  streaming: boolean;
  complete: boolean;
  continuing: boolean;
  locale: Locale;
  readingLocale: Locale | null;
  onRetell: () => void;
  onContinue: () => void;
  onShare: () => void;
}) {
  const { t } = useLocale();
  const canRetell =
    complete && readingLocale !== null && readingLocale !== locale;
  // Show the "let Luna keep going" button only when she stopped on the
  // soft pause note. Hidden during the continue stream so it can't fire
  // twice mid-flight.
  const canContinue = complete && !continuing && isTruncated(interpText);
  // Waiting = in reading phase but the stream hasn't returned a single token yet
  const waiting = phase === "reading" && !interpText;

  // Split the streamed text: first character → drop cap, rest → body
  const { leadChar, rest } = useMemo(() => {
    if (!interpText) return { leadChar: "", rest: "" };
    // For English, first letter is the drop cap. For Chinese, first character.
    const first = interpText[0] ?? "";
    return { leadChar: first, rest: interpText.slice(1) };
  }, [interpText]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="pt-6"
    >
      {/* Echoed question — small, italic, quoted */}
      <div className="mb-8 max-w-[55ch]">
        <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-2">
          {t("reading.asked")}
        </p>
        <p
          className="font-display italic text-[var(--color-paper-dim)]"
          style={{ fontSize: "1.1rem", lineHeight: 1.5 }}
        >
          &ldquo;{question}&rdquo;
        </p>
      </div>

      {/* Three cards */}
      <div className="flex justify-center sm:justify-between items-start gap-3 sm:gap-5 mb-14 flex-wrap">
        {spread.map((d, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: -40, rotate: -10 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{
              delay: i * 0.25,
              duration: 0.7,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <TarotCard
              drawn={d}
              flipped={flipped[i]}
              size="md"
              showPositionLabel
            />
          </motion.div>
        ))}
      </div>

      {/* Luna's interpretation — letter-style */}
      {(interpText || waiting) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="max-w-[58ch] mx-auto"
        >
          <div className="flex items-center gap-4 mb-6">
            <div
              className="h-[1px] flex-1"
              style={{ background: "var(--color-line)" }}
              aria-hidden
            />
            <p
              className="font-display italic"
              style={{ color: "var(--color-amber)", fontSize: "1rem" }}
            >
              {t("reading.luna")}
            </p>
            <div
              className="h-[1px] flex-1"
              style={{ background: "var(--color-line)" }}
              aria-hidden
            />
          </div>

          {waiting ? (
            <WaitingIndicator messages={WAITING_MESSAGES[locale]} />
          ) : (
            <div
              className="letter-body text-[var(--color-paper)] whitespace-pre-line"
              style={{
                fontSize: locale === "zh" ? "1.08rem" : "1.12rem",
                lineHeight: locale === "zh" ? 1.95 : 1.8,
              }}
            >
              {leadChar && <span className="dropcap">{leadChar}</span>}
              {rest}
              {(streaming || continuing) && (
                <span className="inline-block w-[0.45em] h-[1.1em] ml-[0.1em] align-[-0.2em] bg-[var(--color-amber)] animate-pulse" />
              )}
            </div>
          )}

          {/* Continuation button — appears under the letter body when
              Luna paused on the soft truncation note. Lets the user pull
              the rest of the reading without leaving the page. */}
          {canContinue && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-6"
            >
              <button
                type="button"
                onClick={onContinue}
                className="font-label text-[10px] tracking-[0.12em] text-[var(--color-amber)] hover:text-[var(--color-paper)] transition-colors"
              >
                {t("reading.continue.cta")}
              </button>
            </motion.div>
          )}
          {continuing && (
            <p className="mt-4 font-label text-[10px] text-[var(--color-paper-faint)]">
              {t("reading.continue.streaming")}
            </p>
          )}

          {canRetell && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-8 flex items-center gap-3 flex-wrap border-t border-[var(--color-line)] pt-5"
            >
              <span className="font-label text-[10px] text-[var(--color-paper-faint)]">
                {t("reading.retell.notice")}
              </span>
              <button
                type="button"
                onClick={onRetell}
                className="font-label text-[10px] tracking-[0.12em] text-[var(--color-amber)] hover:text-[var(--color-paper)] transition-colors"
              >
                {t("reading.retell.cta")}
              </button>
            </motion.div>
          )}

          {complete && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="mt-12 border-t border-[var(--color-line)] pt-8"
            >
              <div className="flex items-center gap-4 flex-wrap">
                <Link href="/chat" className="btn-ink">
                  {t("reading.followup.chat")}
                </Link>
                <button
                  type="button"
                  onClick={onShare}
                  className="font-label text-[10px] text-[var(--color-amber)] hover:text-[var(--color-paper)] transition-colors"
                >
                  {t("share.button")} ↗
                </button>
                <Link
                  href="/"
                  className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors ml-auto"
                >
                  {t("reading.followup.end")}
                </Link>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}

// Small atmospheric indicator while Luna "is reading the cards".
// Three breathing dots + a flavor line that cycles through `messages`
// — Hearthstone-style. First message starts at a random index so the
// first thing the user sees isn't always the same one.
function WaitingIndicator({ messages }: { messages: string[] }) {
  const [idx, setIdx] = useState(() =>
    Math.floor(Math.random() * messages.length),
  );

  useEffect(() => {
    if (messages.length < 2) return;
    const id = setInterval(() => {
      setIdx((i) => (i + 1) % messages.length);
    }, 3800);
    return () => clearInterval(id);
  }, [messages.length]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center gap-5 py-8"
      aria-live="polite"
    >
      <div className="flex gap-2" aria-hidden>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="inline-block w-[6px] h-[6px] rounded-full"
            style={{ background: "var(--color-amber)" }}
            animate={{
              opacity: [0.25, 1, 0.25],
              scale: [0.85, 1.1, 0.85],
            }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.25,
            }}
          />
        ))}
      </div>
      {/* Fixed min-height avoids the layout jumping as messages of
          different lengths swap in and out. */}
      <div className="relative min-h-[1.6rem] w-full text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={idx}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 0.85, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="font-display italic absolute inset-x-0"
            style={{
              color: "var(--color-paper-dim)",
              fontSize: "1rem",
              letterSpacing: "0.01em",
            }}
          >
            {messages[idx]}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// Unused in this file but kept to preserve exports compat if imported elsewhere
export type { TKey };
