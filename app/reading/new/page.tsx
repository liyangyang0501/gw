"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { TarotCard } from "@/components/TarotCard";
import { drawThree, type DrawnCard } from "@/lib/tarot";

type Phase = "compose" | "shuffling" | "revealing" | "reading";

const EXAMPLES = [
  "I'm stuck between two choices and neither feels right.",
  "Something's off but I can't name it.",
  "I keep going back to someone I said I wouldn't.",
];

export default function NewReading() {
  const [phase, setPhase] = useState<Phase>("compose");
  const [question, setQuestion] = useState("");
  const [spread, setSpread] = useState<DrawnCard[] | null>(null);
  const [flipped, setFlipped] = useState<boolean[]>([false, false, false]);
  const [interpText, setInterpText] = useState("");
  const [textComplete, setTextComplete] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const canSubmit = question.trim().length > 5;

  function handleBegin() {
    if (!canSubmit) return;
    const drawn = drawThree();
    setSpread(drawn);
    setPhase("shuffling");
  }

  // Phase transitions
  useEffect(() => {
    if (phase === "shuffling") {
      const t = setTimeout(() => setPhase("revealing"), 1600);
      return () => clearTimeout(t);
    }
    if (phase === "revealing") {
      // flip cards sequentially: 0.5s, 1.3s, 2.1s after reveal starts
      const timers = [
        setTimeout(() => setFlipped((f) => [true, f[1], f[2]]), 500),
        setTimeout(() => setFlipped((f) => [f[0], true, f[2]]), 1300),
        setTimeout(() => setFlipped((f) => [f[0], f[1], true]), 2100),
        setTimeout(() => setPhase("reading"), 3100),
      ];
      return () => timers.forEach(clearTimeout);
    }
  }, [phase]);

  // Stream Luna's interpretation from the server
  useEffect(() => {
    if (phase !== "reading" || !spread) return;
    const ac = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/reading", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, spread }),
          signal: ac.signal,
        });
        if (!res.ok || !res.body) {
          setInterpText(
            "Luna couldn't reach you this time. The line between us went quiet. Give it a minute and try again.",
          );
          setTextComplete(true);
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
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        setInterpText(
          "Something interrupted the reading. Refresh and try again when you're ready.",
        );
        setTextComplete(true);
      }
    })();
    return () => ac.abort();
  }, [phase, spread, question]);

  return (
    <>
      <header className="w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        {phase === "compose" && (
          <Link
            href="/"
            className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
          >
            ← back
          </Link>
        )}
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
              question={question}
              spread={spread}
              flipped={flipped}
              interpText={interpText}
              streaming={phase === "reading" && !textComplete}
              complete={textComplete}
            />
          )}
        </AnimatePresence>
      </main>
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
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="pt-6 sm:pt-12"
    >
      <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-5">
        a new reading
      </p>
      <h1
        className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-4"
        style={{ fontSize: "clamp(2rem, 8vw, 3.4rem)" }}
      >
        What&apos;s on your mind
        <br />
        <span style={{ color: "var(--color-amber)" }}>tonight?</span>
      </h1>
      <p
        className="text-[var(--color-paper-dim)] mb-8 max-w-[40ch]"
        style={{ fontSize: "1.05rem", lineHeight: 1.6 }}
      >
        Write freely. One sentence is enough. Luna won&apos;t rush you, and she
        won&apos;t judge the question.
      </p>

      <textarea
        ref={textareaRef}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Start wherever. Even the rambling kind of thought counts."
        className="journal-input"
        rows={5}
        autoFocus
      />

      <div className="mt-6">
        <p className="font-label text-[9px] text-[var(--color-paper-faint)] mb-3">
          or borrow one
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          {EXAMPLES.map((ex) => (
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
        <button
          onClick={onBegin}
          disabled={!canSubmit}
          className="btn-ink"
        >
          Draw three cards
        </button>
        <span className="font-label text-[10px] text-[var(--color-paper-faint)]">
          past · present · future
        </span>
      </div>
    </motion.div>
  );
}

// ────────────────────────────────────────────────────────────────
// SHUFFLING
// ────────────────────────────────────────────────────────────────
function ShufflingView() {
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
        Luna is pulling your cards…
      </motion.p>
    </motion.div>
  );
}

// ────────────────────────────────────────────────────────────────
// READING (reveal + interpretation)
// ────────────────────────────────────────────────────────────────
function ReadingView({
  question,
  spread,
  flipped,
  interpText,
  streaming,
  complete,
}: {
  question: string;
  spread: DrawnCard[];
  flipped: boolean[];
  interpText: string;
  streaming: boolean;
  complete: boolean;
}) {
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
          you asked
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
            animate={{
              opacity: 1,
              y: 0,
              rotate: 0,
            }}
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

      {/* Luna's interpretation */}
      {interpText ? (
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
              — Luna
            </p>
            <div
              className="h-[1px] flex-1"
              style={{ background: "var(--color-line)" }}
              aria-hidden
            />
          </div>

          <div
            className="font-body text-[var(--color-paper)] whitespace-pre-line"
            style={{ fontSize: "1.1rem", lineHeight: 1.75 }}
          >
            {interpText}
            {streaming && (
              <span className="inline-block w-[0.45em] h-[1.1em] ml-[0.1em] align-[-0.2em] bg-[var(--color-amber)] animate-pulse" />
            )}
          </div>

          {complete && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="mt-12"
            >
              <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-3">
                ask her more
              </p>
              <textarea
                placeholder="Something she said you want to sit with?"
                className="journal-input"
                rows={3}
              />
              <div className="mt-5 flex items-center gap-4 flex-wrap">
                <button className="btn-ghost">Send</button>
                <Link
                  href="/"
                  className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
                >
                  end the reading ↓
                </Link>
              </div>
            </motion.div>
          )}
        </motion.div>
      ) : null}
    </motion.div>
  );
}
