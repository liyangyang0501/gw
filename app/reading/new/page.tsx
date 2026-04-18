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
import type { ChatMessage } from "@/lib/characters/types";
import { useAuth } from "@/components/AuthProvider";
import { InstallPrompt } from "@/components/InstallPrompt";
import { ShareSheet } from "@/components/ShareSheet";
import { createClient } from "@/lib/supabase/client";
import {
  createReading,
  finalizeReading,
  retellReading,
  insertMessage,
} from "@/lib/db/readings";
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
  // Locale the current reading was generated in (null until first fetch kicks off).
  // Diverges from `locale` when the user switches language after the reading is done,
  // which is how we know whether to offer a re-tell.
  const [readingLocale, setReadingLocale] = useState<Locale | null>(null);
  // Follow-up conversation after the opening reading. Alternates user/assistant.
  // Partial assistant text during streaming lives in `chatStreamText` so we
  // only commit to `messages` once the stream is done.
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatStreamText, setChatStreamText] = useState("");
  const [chatStreaming, setChatStreaming] = useState(false);
  // Once the first reading completes, fire the install prompt.
  // `triggered` stays true for the rest of this page lifetime; the
  // InstallPrompt itself decides whether to render (eligibility, dismissal,
  // standalone detection).
  const [installPromptTriggered, setInstallPromptTriggered] = useState(false);
  // Controls the share bottom sheet.
  const [shareOpen, setShareOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Also gate on `user` so we don't start a reading before the anonymous
  // session is ready — the DB insert would fail RLS without a user_id.
  const canSubmit = question.trim().length > 5 && !!user && !authLoading;

  async function handleBegin() {
    if (!canSubmit || !user) return;
    const drawn = drawThree();
    const q = question.trim();

    track("reading_started", { locale, question_length: q.length });

    setSpread(drawn);
    setReadingLocale(null); // new reading will use current locale when it fires
    setInterpText("");
    setTextComplete(false);
    setMessages([]);
    setChatStreamText("");
    setChatStreaming(false);
    readingIdRef.current = null;
    hasOpeningRef.current = false;
    setShareOpen(false);
    setPhase("shuffling");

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
    setMessages([]);
    setChatStreamText("");
    setChatStreaming(false);
    setReadingLocale(locale); // triggers the fetch effect
  }

  async function handleSendFollowup(userText: string) {
    const text = userText.trim();
    if (!text || chatStreaming || !spread || !interpText) return;

    // Build the history we'll send to the API: opening reading as the
    // assistant's first turn, then all completed follow-ups, then the
    // brand-new user turn we're about to send.
    const historyForApi: ChatMessage[] = [
      { role: "assistant", content: interpText },
      ...messages,
      { role: "user", content: text },
    ];

    // Optimistic UI: add user turn to the transcript immediately.
    setMessages((m) => [...m, { role: "user", content: text }]);
    setChatStreamText("");
    setChatStreaming(true);

    // Turn index for analytics: counts "user turns in this chat so far",
    // i.e. 1 for the first follow-up, 2 for the second, etc.
    const turnIndex = messages.filter((m) => m.role === "user").length + 1;
    const effectiveLocale = readingLocale ?? locale;
    track("followup_sent", {
      locale: effectiveLocale,
      message_length: text.length,
      turn_index: turnIndex,
    });

    // Persist the user message now — even if the assistant stream fails
    // later, we still want to remember what the user said.
    const rid = readingIdRef.current;
    if (rid) {
      insertMessage(supabase, rid, { role: "user", content: text });
    }

    const streamStarted = Date.now();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          spread,
          locale: effectiveLocale,
          history: historyForApi,
        }),
      });

      if (!res.ok || !res.body) {
        const errMsg = t("reading.error.network");
        setMessages((m) => [...m, { role: "assistant", content: errMsg }]);
        setChatStreamText("");
        setChatStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setChatStreamText(acc);
      }
      // Commit the completed stream as a message and clear the partial buffer.
      setMessages((m) => [...m, { role: "assistant", content: acc }]);
      setChatStreamText("");
      setChatStreaming(false);

      track("followup_completed", {
        locale: effectiveLocale,
        reply_length: acc.length,
        turn_index: turnIndex,
        stream_duration_ms: Date.now() - streamStarted,
      });

      // Persist Luna's reply.
      if (rid) {
        insertMessage(supabase, rid, { role: "assistant", content: acc });
      }
    } catch {
      const errMsg = t("reading.error.interrupted");
      setMessages((m) => [...m, { role: "assistant", content: errMsg }]);
      setChatStreamText("");
      setChatStreaming(false);
    }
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
              locale={locale}
              readingLocale={readingLocale}
              onRetell={handleRetell}
              messages={messages}
              chatStreamText={chatStreamText}
              chatStreaming={chatStreaming}
              onSendFollowup={handleSendFollowup}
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
}: {
  question: string;
  setQuestion: (v: string) => void;
  canSubmit: boolean;
  onBegin: () => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const { t } = useLocale();
  const examples = useMemo(
    () => [t("compose.example.1"), t("compose.example.2"), t("compose.example.3")],
    [t],
  );
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="pt-6 sm:pt-12"
    >
      <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-5">
        {t("compose.kicker")}
      </p>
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
          {examples.map((ex) => (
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
        <button onClick={onBegin} disabled={!canSubmit} className="btn-ink">
          {t("compose.cta")}
        </button>
        <span className="font-label text-[10px] text-[var(--color-paper-faint)]">
          {t("compose.ppp")}
        </span>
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
  locale,
  readingLocale,
  onRetell,
  messages,
  chatStreamText,
  chatStreaming,
  onSendFollowup,
  onShare,
}: {
  phase: Phase;
  question: string;
  spread: DrawnCard[];
  flipped: boolean[];
  interpText: string;
  streaming: boolean;
  complete: boolean;
  locale: Locale;
  readingLocale: Locale | null;
  onRetell: () => void;
  messages: ChatMessage[];
  chatStreamText: string;
  chatStreaming: boolean;
  onSendFollowup: (text: string) => void;
  onShare: () => void;
}) {
  const { t } = useLocale();
  const canRetell =
    complete && readingLocale !== null && readingLocale !== locale;
  // Waiting = in reading phase but the stream hasn't returned a single token yet
  const waiting = phase === "reading" && !interpText;
  const [followupInput, setFollowupInput] = useState("");
  const followupRef = useRef<HTMLTextAreaElement>(null);

  function submitFollowup() {
    const text = followupInput.trim();
    if (!text || chatStreaming) return;
    onSendFollowup(text);
    setFollowupInput("");
  }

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
              {streaming && (
                <span className="inline-block w-[0.45em] h-[1.1em] ml-[0.1em] align-[-0.2em] bg-[var(--color-amber)] animate-pulse" />
              )}
            </div>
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
              className="mt-12"
            >
              {/* Transcript of back-and-forth after the opening reading */}
              {(messages.length > 0 || chatStreaming) && (
                <div className="space-y-8 mb-10">
                  {messages.map((m, i) => (
                    <ChatBubble
                      key={i}
                      role={m.role}
                      text={m.content}
                      locale={locale}
                    />
                  ))}
                  {chatStreaming && (
                    <ChatBubble
                      role="assistant"
                      text={chatStreamText}
                      locale={locale}
                      streaming
                      waitingMessages={WAITING_MESSAGES[locale]}
                    />
                  )}
                </div>
              )}

              {/* Input for next follow-up — hidden while Luna is replying */}
              {!chatStreaming && (
                <div className="border-t border-[var(--color-line)] pt-8">
                  <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-3">
                    {t("reading.followup.label")}
                  </p>
                  <textarea
                    ref={followupRef}
                    value={followupInput}
                    onChange={(e) => setFollowupInput(e.target.value)}
                    onKeyDown={(e) => {
                      // Cmd/Ctrl + Enter submits
                      if (
                        (e.metaKey || e.ctrlKey) &&
                        e.key === "Enter"
                      ) {
                        e.preventDefault();
                        submitFollowup();
                      }
                    }}
                    placeholder={t("reading.followup.placeholder")}
                    className="journal-input"
                    rows={3}
                  />
                  <div className="mt-5 flex items-center gap-4 flex-wrap">
                    <button
                      type="button"
                      onClick={submitFollowup}
                      disabled={!followupInput.trim()}
                      className="btn-ghost disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {t("reading.followup.send")}
                    </button>
                    <button
                      type="button"
                      onClick={onShare}
                      className="font-label text-[10px] text-[var(--color-amber)] hover:text-[var(--color-paper)] transition-colors"
                    >
                      {t("share.button")} ↗
                    </button>
                    <Link
                      href="/chat"
                      className="font-label text-[10px] text-[var(--color-amber)] hover:text-[var(--color-paper)] transition-colors ml-auto"
                    >
                      {t("reading.followup.chat")}
                    </Link>
                    <Link
                      href="/"
                      className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
                    >
                      {t("reading.followup.end")}
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}

// One exchange in the follow-up conversation. User messages read like a
// quick journal margin-note; Luna's replies continue in her letter voice but
// without the drop-cap (that's reserved for the opening reading).
function ChatBubble({
  role,
  text,
  locale,
  streaming = false,
  waitingMessages,
}: {
  role: "user" | "assistant";
  text: string;
  locale: Locale;
  streaming?: boolean;
  waitingMessages?: string[];
}) {
  const { t } = useLocale();
  const isUser = role === "user";
  const isWaiting = streaming && !text;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <p
        className="font-label text-[10px] text-[var(--color-paper-faint)] mb-2"
        style={isUser ? undefined : { color: "var(--color-amber)" }}
      >
        {isUser ? t("reading.asked") : t("reading.luna")}
      </p>

      {isUser ? (
        <p
          className="font-display italic text-[var(--color-paper-dim)] whitespace-pre-line"
          style={{ fontSize: "1.05rem", lineHeight: 1.55 }}
        >
          &ldquo;{text}&rdquo;
        </p>
      ) : isWaiting && waitingMessages ? (
        <WaitingIndicator messages={waitingMessages} />
      ) : (
        <div
          className="font-body text-[var(--color-paper)] whitespace-pre-line"
          style={{
            fontSize: locale === "zh" ? "1.02rem" : "1.06rem",
            lineHeight: locale === "zh" ? 1.85 : 1.7,
            fontFamily: locale === "zh" ? "var(--font-hand)" : "var(--font-body)",
            fontStyle: locale === "zh" ? "normal" : "italic",
          }}
        >
          {text}
          {streaming && (
            <span className="inline-block w-[0.45em] h-[1.1em] ml-[0.1em] align-[-0.2em] bg-[var(--color-amber)] animate-pulse" />
          )}
        </div>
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
