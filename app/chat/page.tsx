"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { TarotCard } from "@/components/TarotCard";
import { useAuth } from "@/components/AuthProvider";
import { useLocale } from "@/components/LocaleProvider";
import { createClient } from "@/lib/supabase/client";
import { CARDS, type DrawnCard } from "@/lib/tarot";
import {
  listChatMessages,
  insertChatMessage,
  hasCompletedReading,
  clearChatHistory,
  type ChatMessageRow,
} from "@/lib/db/chat";
import { getLatestReading, type ReadingRow } from "@/lib/db/readings";
import {
  CHAT_DAILY_LIMIT,
  isOwnerEmail,
  getTodayChatUserTurns,
} from "@/lib/db/quota";
import { DEFAULT_CHARACTER_ID } from "@/lib/characters";
import { track } from "@/lib/analytics";
import { QuotaModal } from "@/components/QuotaModal";

// Free-form chat with Luna. Gated: the user must have completed at least
// one reading with the character first. Empty threads stay empty — Luna
// waits for the user to write something. The server-side bridge context
// (latest reading + spread + interpretation) is injected on every reply
// so she remembers the reading without needing to kick things off.

const CHARACTER_ID = DEFAULT_CHARACTER_ID;

type UiState =
  | { kind: "loading" }
  | { kind: "gate" } // no reading yet
  | { kind: "preview" }
  | { kind: "ready"; history: ChatMessageRow[]; spread: ReadingRow | null };

export default function ChatPage() {
  const { t, locale } = useLocale();
  const { user, loading: authLoading } = useAuth();
  const supabase = useMemo(() => createClient(), []);

  const [ui, setUi] = useState<UiState>({ kind: "loading" });
  const [input, setInput] = useState("");
  const [streamingText, setStreamingText] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // User turns used today (counted from chat_messages). Kept in state so
  // the "X/30" counter updates locally as the user sends.
  const [turnsUsed, setTurnsUsed] = useState<number | null>(null);
  const [quotaModalOpen, setQuotaModalOpen] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);

  // Initial load: gate check + history.
  useEffect(() => {
    if (ui.kind !== "loading") return;
    const timer = window.setTimeout(() => {
      setUi((current) => (current.kind === "loading" ? { kind: "preview" } : current));
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [ui.kind]);

  // Initial load: gate check + history.
  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;
    (async () => {
      const hasReading = await hasCompletedReading(
        supabase,
        user.id,
        CHARACTER_ID,
      );
      if (cancelled) return;
      if (!hasReading) {
        setUi({ kind: "gate" });
        track("chat_gated", { locale });
        return;
      }
      const [rows, latest, used] = await Promise.all([
        listChatMessages(supabase, user.id, CHARACTER_ID),
        getLatestReading(supabase, user.id, CHARACTER_ID),
        getTodayChatUserTurns(supabase, user.id, CHARACTER_ID),
      ]);
      if (cancelled) return;
      setUi({ kind: "ready", history: rows, spread: latest });
      setTurnsUsed(used);
      track("chat_opened", { locale, had_history: rows.length > 0 });
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, supabase, locale]);

  // Auto-scroll to the bottom on new content. Scroll the window (not an
  // inner container) because the outer layout isn't height-locked; an
  // inner overflow would need a bounded parent. Sticky composer below
  // keeps the input in view.
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });
  }, [ui, streamingText, streaming]);

  async function streamFromServer(nextHistory: ChatMessageRow[]) {
    if (!user) return;
    const historyForLlm = nextHistory.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setStreaming(true);
    setStreamingText("");
    setError(null);
    const startedAt = Date.now();

    let response: Response;
    try {
      response = await fetch("/api/chat/free", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          character_id: CHARACTER_ID,
          history: historyForLlm,
        }),
      });
    } catch {
      setStreaming(false);
      setError(t("chat.error.generic"));
      return;
    }

    if (response.status === 429) {
      setStreaming(false);
      track("quota_reached", { surface: "chat" });
      setQuotaModalOpen(true);
      return;
    }
    if (!response.ok || !response.body) {
      setStreaming(false);
      setError(t("chat.error.generic"));
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let acc = "";
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        acc += chunk;
        setStreamingText(acc);
      }
    } catch {
      setError(t("chat.error.generic"));
    }

    const text = acc.trim();
    setStreaming(false);
    setStreamingText("");

    if (!text) return;

    // Persist the assistant turn.
    await insertChatMessage(supabase, {
      user_id: user.id,
      character_id: CHARACTER_ID,
      role: "assistant",
      content: text,
    });

    // Reload history so ids and timestamps come from the DB.
    const rows = await listChatMessages(supabase, user.id, CHARACTER_ID);
    setUi((prev) => ({
      kind: "ready",
      history: rows,
      spread: prev.kind === "ready" ? prev.spread : null,
    }));

    const duration = Date.now() - startedAt;
    const userTurns = rows.filter((r) => r.role === "user").length;
    track("chat_reply_completed", {
      locale,
      reply_length: text.length,
      turn_index: userTurns,
      stream_duration_ms: duration,
    });
  }

  async function onClear() {
    if (!user || ui.kind !== "ready" || streaming) return;
    if (!window.confirm(t("chat.clear.confirm"))) return;
    await clearChatHistory(supabase, user.id, CHARACTER_ID);
    setUi((prev) => ({
      kind: "ready",
      history: [],
      spread: prev.kind === "ready" ? prev.spread : null,
    }));
  }

  async function onSend() {
    if (!user || ui.kind !== "ready") return;
    const content = input.trim();
    if (!content || streaming) return;

    // Client-side quota gate. Server still enforces authoritatively,
    // but blocking here avoids persisting a user turn we know will 429.
    // Owner emails bypass, matching the server.
    const ownerBypass = isOwnerEmail(user.email);
    if (
      !ownerBypass &&
      turnsUsed !== null &&
      turnsUsed >= CHAT_DAILY_LIMIT
    ) {
      track("quota_reached", { surface: "chat" });
      setQuotaModalOpen(true);
      return;
    }

    setInput("");
    // Optimistic: push the user turn and persist it.
    await insertChatMessage(supabase, {
      user_id: user.id,
      character_id: CHARACTER_ID,
      role: "user",
      content,
    });
    const rows = await listChatMessages(supabase, user.id, CHARACTER_ID);
    setUi((prev) => ({
      kind: "ready",
      history: rows,
      spread: prev.kind === "ready" ? prev.spread : null,
    }));
    setTurnsUsed((n) => (n ?? 0) + 1);

    const userTurns = rows.filter((r) => r.role === "user").length;
    track("chat_message_sent", {
      locale,
      message_length: content.length,
      turn_index: userTurns,
    });

    await streamFromServer(rows);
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

      <main className="chat-workspace flex-1 px-5 mx-auto w-full max-w-[920px] flex flex-col">
        <div className="chat-head pt-4 pb-5 flex items-baseline justify-between gap-4 flex-wrap">
          <p className="font-label text-[10px] text-[var(--color-paper-faint)] tracking-[0.15em] uppercase">
            {t("chat.title")}
          </p>
          {ui.kind === "ready" && turnsUsed !== null && (
            <p className="font-label text-[9px] text-[var(--color-paper-faint)]">
              {t("quota.chat.remaining").replace(
                "{n}",
                String(Math.max(0, turnsUsed)),
              )}
            </p>
          )}
        </div>

        {ui.kind === "loading" && <LoadingSkeleton />}
        {ui.kind === "preview" && <ChatPreview />}
        {ui.kind === "gate" && <GateScreen />}
        {ui.kind === "ready" && (
          <>
            {ui.spread && <SpreadStrip reading={ui.spread} />}
            {/* Bottom padding leaves room for the sticky composer so the
                last message isn't hidden under it. */}
            <div ref={threadRef} className="chat-thread space-y-5 pb-40">
              {ui.history.map((m) => (
                <Bubble key={m.id} role={m.role} content={m.content} />
              ))}
              {streaming && streamingText && (
                <Bubble role="assistant" content={streamingText} streaming />
              )}
              {streaming && !streamingText && <TypingDots />}
              {error && (
                <p className="text-[var(--color-paper-dim)] text-[0.9rem] italic">
                  {error}
                </p>
              )}
            </div>

            {/* Sticky composer — stays at bottom of viewport as thread grows.
                Blurred bg so long messages don't peek through. */}
            <div className="chat-composer sticky bottom-0 -mx-5 px-5 pt-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] border-t border-[var(--color-line)] bg-[var(--color-bg)]/85 backdrop-blur-sm">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  // Enter to send, Shift+Enter for newline. isComposing
                  // guards against IME candidates (pinyin, etc.) — hitting
                  // Enter to pick a Chinese character mustn't submit.
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  ) {
                    e.preventDefault();
                    void onSend();
                  }
                }}
                placeholder={t("chat.input.placeholder")}
                className="journal-input"
                rows={2}
                disabled={streaming}
              />
              <div className="mt-3 flex items-center gap-4">
                {/* Secondary actions on the left, primary Send on the
                    right — right-handed users hit Send without crossing. */}
                <Link
                  href="/"
                  className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
                >
                  {t("chat.back")}
                </Link>
                {ui.history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void onClear()}
                    disabled={streaming}
                    className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors disabled:opacity-40"
                  >
                    {t("chat.clear")}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void onSend()}
                  disabled={!input.trim() || streaming}
                  className="btn-ghost disabled:opacity-40 disabled:cursor-not-allowed ml-auto"
                >
                  {t("chat.send")}
                </button>
              </div>
            </div>
          </>
        )}
      </main>

      <QuotaModal
        open={quotaModalOpen}
        surface="chat"
        onClose={() => setQuotaModalOpen(false)}
      />
    </>
  );
}

function Bubble({
  role,
  content,
  streaming,
}: {
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}) {
  const { t } = useLocale();
  const isUser = role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={isUser ? "flex justify-end" : "flex justify-start"}
    >
      <div className="chat-bubble-wrap max-w-[85%]">
        {!isUser && (
          <p className="font-label text-[9px] text-[var(--color-amber)] mb-1 tracking-[0.1em] uppercase">
            {t("reading.luna")}
          </p>
        )}
        <div
          className={
            isUser
              ? "chat-bubble chat-bubble--user px-4 py-3 rounded-[4px] bg-[var(--color-amber)]/15 border border-[var(--color-amber-deep)]/40"
              : "chat-bubble chat-bubble--luna px-4 py-3 rounded-[4px] bg-[var(--color-paper)]/[0.04] border border-[var(--color-line)]"
          }
        >
          <p
            className="text-[var(--color-paper)] whitespace-pre-wrap"
            style={{ fontSize: "1rem", lineHeight: 1.6 }}
          >
            {content}
            {streaming && (
              <span className="inline-block w-[0.5ch] animate-pulse">▍</span>
            )}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function GateScreen() {
  const { t } = useLocale();
  return (
    <div className="chat-gate pt-6 max-w-[40ch]">
      <h1
        className="font-display italic text-[var(--color-paper)] leading-[1.15] mb-5"
        style={{ fontSize: "clamp(1.6rem, 5.5vw, 2.2rem)" }}
      >
        {t("chat.gate.title")}
      </h1>
      <p
        className="text-[var(--color-paper-dim)] mb-8"
        style={{ fontSize: "1.05rem", lineHeight: 1.65 }}
      >
        {t("chat.gate.desc")}
      </p>
      <Link href="/reading/new" className="btn-ink">
        {t("chat.gate.cta")}
      </Link>
    </div>
  );
}

// Three soft pulsing dots while Luna is thinking. Deliberately wordless —
// the cycling-flavor-text version is reserved for the reading page.
function TypingDots() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="flex justify-start"
    >
      <div className="inline-flex items-center gap-[5px] py-2">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-[5px] h-[5px] rounded-full bg-[var(--color-paper-faint)] animate-pulse"
            style={{ animationDelay: `${i * 180}ms` }}
          />
        ))}
      </div>
    </motion.div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="pt-4 space-y-4" aria-hidden>
      <div
        className="h-4 w-2/3 animate-pulse"
        style={{ background: "var(--color-line)" }}
      />
      <div
        className="h-4 w-1/2 animate-pulse"
        style={{ background: "var(--color-line)" }}
      />
    </div>
  );
}

const PREVIEW_SPREAD: DrawnCard[] = [
  { card: CARDS.find((card) => card.id === "hermit") ?? CARDS[0], reversed: false, position: "past" },
  { card: CARDS.find((card) => card.id === "moon") ?? CARDS[1], reversed: false, position: "present" },
  { card: CARDS.find((card) => card.id === "cups_3") ?? CARDS[2], reversed: false, position: "future" },
];

function ChatPreview() {
  const { locale } = useLocale();
  const copy =
    locale === "zh"
      ? {
          title: "和露娜聊聊",
          subtitle: "继续你刚才的占卜。",
          latest: "最近一次占卜",
          question: "“今晚我心里一直放不下什么？”",
          view: "查看完整解读",
          luna1: "月亮停在中央。它要你相信自己的感觉，即使你还说不清它。",
          user: "我一直在怀疑一个决定。好像每一步都在绕回原点。",
          luna2: "那不是迷雾在阻止你。它只是让你慢下来，别急着把不确定当成错误。",
          ask: "问露娜",
          note: "Luna can make mistakes. Take what resonates.",
        }
      : {
          title: "Chat with Luna",
          subtitle: "Continue your conversation.",
          latest: "Latest reading",
          question: "“What’s on your mind tonight?”",
          view: "View full reading",
          luna1: "The Moon sits at the center tonight. It asks you to trust what you feel, even if you can't name it yet.",
          user: "I've been feeling uncertain about a decision. I keep second-guessing myself.",
          luna2: "That's the Moon's fog. It's not here to stop you, only to soften the rush.",
          ask: "Ask Luna",
          note: "Luna can make mistakes. Take what resonates.",
        };

  return (
    <section className="chat-preview">
      <div className="chat-preview__head">
        <h1 className="font-display italic">{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </div>

      <aside className="chat-preview__reading">
        <p className="font-label">{copy.latest}</p>
        <span>Today, 9:41 PM</span>
        <div className="chat-preview__cards" aria-hidden>
          {PREVIEW_SPREAD.map((drawn) => (
            <TarotCard key={drawn.card.id} drawn={drawn} flipped staticFace size="sm" />
          ))}
        </div>
        <p className="font-display italic">{copy.question}</p>
        <Link href="/readings" className="btn-ghost">
          {copy.view}
        </Link>
      </aside>

      <div className="chat-preview__thread" aria-hidden>
        <Bubble role="assistant" content={copy.luna1} />
        <Bubble role="user" content={copy.user} />
        <Bubble role="assistant" content={copy.luna2} />
      </div>

      <div className="chat-preview__composer">
        <span>{copy.ask}</span>
        <button type="button" aria-label={copy.ask}>↑</button>
      </div>

      <p className="chat-preview__note font-label">{copy.note}</p>
    </section>
  );
}

// Compact recap of the user's most recent reading, shown above the chat
// thread. Mirrors what the server already injects into Luna's context so
// the user sees the same bridge she's reading from. Collapsible because
// the thread grows long; once the user is mid-conversation they may not
// need the cards on screen any more.
function SpreadStrip({ reading }: { reading: ReadingRow }) {
  const { t } = useLocale();
  const [open, setOpen] = useState(true);
  return (
    <div className="chat-spread-strip mb-5 border-y border-[var(--color-line)] py-4 -mx-5 px-5 bg-[var(--color-paper)]/[0.02]">
      <div className="flex items-center justify-between gap-3 mb-3">
        <p className="font-label text-[10px] tracking-[0.12em] uppercase text-[var(--color-amber)]">
          {t("chat.spread.label")}
        </p>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
        >
          {open ? t("chat.spread.collapse") : t("chat.spread.expand")}
        </button>
      </div>
      {open && (
        <>
          <p
            className="font-display italic text-[var(--color-paper-dim)] mb-4"
            style={{ fontSize: "0.95rem", lineHeight: 1.5 }}
          >
            &ldquo;{reading.question}&rdquo;
          </p>
          <div className="flex justify-center sm:justify-start items-start gap-3 flex-wrap">
            {reading.spread.map((d, i) => (
              <TarotCard
                key={i}
                drawn={d}
                flipped
                staticFace
                size="sm"
                showPositionLabel
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
