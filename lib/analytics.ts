// Typed event dictionary for PostHog.
//
// Everything client-side goes through `track(event, props)` so the set of
// valid events is visible in one place and TypeScript catches typos. The
// actual PostHog SDK initialization lives in components/PostHogProvider.tsx.
//
// Hard privacy rules — read before adding events:
//   1. NEVER pass the user's question text, Luna's reply, message bodies,
//      card interpretations, or any free-form content the user wrote.
//   2. Metadata only: locale, card ids, counts, durations, dismiss/accept
//      booleans, etc.
//   3. Don't track email addresses or names as event properties — user
//      identity is handled separately via PostHog's identify/alias flows.

import posthog from "posthog-js";

import type { Locale } from "./i18n";
import type { DrawnCard } from "./tarot";

// ─────────────────────────────────────────────────────────────
// Event catalog — each entry is `event name → allowed props shape`.
// Anything not on this map is a compile error when passed to track().
// ─────────────────────────────────────────────────────────────

export type EventMap = {
  landing_viewed: { locale: Locale };

  language_switched: { from: Locale; to: Locale };

  // Reading flow
  reading_started: {
    locale: Locale;
    question_length: number; // chars only — never the question itself
  };
  reading_completed: {
    locale: Locale;
    interpretation_length: number;
    cards: string[]; // tarot card ids (e.g. ["moon", "lovers", "star"])
    reversed_count: number;
    stream_duration_ms: number;
  };
  reading_failed: {
    locale: Locale;
    reason: "network" | "interrupted";
  };
  reading_continued: {
    locale: Locale | null;
    added_length: number;
    stream_duration_ms: number;
  };
  retell_used: { from_locale: Locale; to_locale: Locale };
  followup_sent: {
    locale: Locale;
    message_length: number;
    turn_index: number; // 1-based: first follow-up is 1
  };
  followup_completed: {
    locale: Locale;
    reply_length: number;
    turn_index: number;
    stream_duration_ms: number;
  };

  // Share
  share_opened: { source: "reading_flow" | "detail_page"; locale: Locale };
  share_downloaded: { locale: Locale };
  share_native: { locale: Locale };
  share_link_copied: { locale: Locale };
  share_generate_failed: { locale: Locale; status: number };

  // Auth
  signin_started: {};
  signin_sent: {}; // magic link dispatched (no email logged)
  signin_completed: {}; // anonymous → identified

  // Install / PWA
  install_prompt_shown: { platform: "ios" | "android" | "other" };
  install_accepted: { platform: "ios" | "android" | "other" };
  install_dismissed: { platform: "ios" | "android" | "other" };

  // Free-form chat (/chat surface)
  chat_opened: { locale: Locale; had_history: boolean };
  chat_gated: { locale: Locale }; // saw "do a reading first" screen
  chat_opening_generated: { locale: Locale; stream_duration_ms: number };
  chat_message_sent: {
    locale: Locale;
    message_length: number;
    turn_index: number;
  };
  chat_reply_completed: {
    locale: Locale;
    reply_length: number;
    turn_index: number;
    stream_duration_ms: number;
  };

  // Daily quota walls + Pro upgrade
  quota_reached: { surface: "reading" | "chat" };
  waitlist_pro_opened: { surface: "reading" | "chat" };
  waitlist_pro_submitted: { surface: "reading" | "chat" };
  pro_upgrade_clicked: { surface: "reading" | "chat" };

  // Web Push
  push_enable_clicked: { surface: "daily_page" };
  push_permission_granted: {};
  push_permission_denied: {};
  push_subscribed: { locale: Locale };
  push_unsubscribed: {};

  // Reader character drawer (Luna / Kai intro on landing)
  reader_drawer_opened: { reader: "luna" | "kai" };
  reader_drawer_closed: { reader: "luna" | "kai" };
};

export type EventName = keyof EventMap;

/**
 * Fire a typed analytics event. Safe to call from anywhere in client code.
 * No-op on the server (posthog-js is client-only) and when PostHog hasn't
 * been initialized (missing env var in dev).
 */
export function track<E extends EventName>(
  event: E,
  props: EventMap[E],
): void {
  if (typeof window === "undefined") return;
  try {
    posthog.capture(event, props as Record<string, unknown>);
  } catch (err) {
    // Never break the app because of telemetry
    console.warn("[analytics] capture failed:", err);
  }
}

// ─────────────────────────────────────────────────────────────
// Helpers for shaping card-related props consistently.
// ─────────────────────────────────────────────────────────────

export function spreadProps(spread: DrawnCard[]): {
  cards: string[];
  reversed_count: number;
} {
  return {
    cards: spread.map((d) => d.card.id),
    reversed_count: spread.filter((d) => d.reversed).length,
  };
}
