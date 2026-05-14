// Per-user daily action quotas. Separate from lib/db/usage.ts — that one
// tracks LLM tokens as a cost backstop (invisible to users). This module
// tracks the user-facing counts people see in the UI: "3 readings today",
// "30 chat turns today". Normal usage hits these walls first; the token
// budget only triggers for abusive patterns (very long messages, etc).
//
// Counts come straight from the source tables (readings, chat_messages)
// so they can't drift from reality. No extra counter table to maintain.

import type { SupabaseClient } from "@supabase/supabase-js";

/** User-facing daily ceilings. Tweak here only — UI reads these too. */
export const READING_DAILY_LIMIT = 3;
export const CHAT_DAILY_LIMIT = 30;

/** Pro-tier ceilings. Readings are effectively unlimited (100/day is well
 *  above realistic usage; the cap exists to stop scripted scrapers from
 *  burning a Pro account into token-cost territory). Chat is a real cap:
 *  each chat turn carries accumulated context, so cost-per-turn is ~3×
 *  cost-per-reading. 100 turns/day caps worst-case spend at ~$9/user
 *  on DeepSeek v3.2 — fits inside the $8 subscription margin once
 *  averaged across users who don't max out. */
export const PRO_READING_DAILY_LIMIT = 100;
export const PRO_CHAT_DAILY_LIMIT = 100;

/** Emails that bypass the per-user daily limits (owner / testers).
 *  Configured via `NEXT_PUBLIC_NOCTUA_OWNER_EMAILS` — comma-separated list.
 *  Exposed to the client so the page's client-side gate can also skip,
 *  otherwise the server would allow it but the UI would still block. The
 *  list isn't a security boundary; it just disables the dev paywall.
 */
export function isOwnerEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const raw = process.env.NEXT_PUBLIC_NOCTUA_OWNER_EMAILS ?? "";
  if (!raw) return false;
  const allow = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return allow.includes(email.toLowerCase());
}

function startOfTodayUtcIso(): string {
  const d = new Date();
  return new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
  ).toISOString();
}

/** How many readings the user has started today (any status) for this
 *  character. We count creation, not completion, so that a failed LLM
 *  call still uses up an attempt — otherwise users could spam the
 *  reading button on network errors and burn cost. */
export async function getTodayReadings(
  supabase: SupabaseClient,
  userId: string,
  characterId: string,
): Promise<number> {
  // Plain row fetch + client-side length, mirroring the pattern in
  // lib/db/chat.ts:hasCompletedReading — some PostgREST/RLS combinations
  // reject head-only counts while happily returning the same rows, and
  // the failure mode here (fail-closed) means a false RLS error would
  // strand a user at the limit. Daily readings cap at 3 rows per user
  // per character, so fetching ids is negligible.
  const { data, error } = await supabase
    .from("readings")
    .select("id")
    .eq("user_id", userId)
    .eq("character_id", characterId)
    .gte("created_at", startOfTodayUtcIso());
  if (error) {
    console.error(
      `[quota] getTodayReadings failed: code=${error.code} message=${error.message}`,
    );
    // Fail closed: treat a hiccup as "at the limit" so we don't accidentally
    // hand out free extra attempts. Matches the philosophy of the token
    // backstop but opposite direction (fail-open there is safer, fail-closed
    // here is safer).
    return READING_DAILY_LIMIT;
  }
  return data?.length ?? 0;
}

/** User turns today in the free-chat thread for this character. We count
 *  only role='user' rows because that's the action gate (sending a message)
 *  — an assistant reply doesn't "cost" the user a turn. */
export async function getTodayChatUserTurns(
  supabase: SupabaseClient,
  userId: string,
  characterId: string,
): Promise<number> {
  // Same count-via-rows pattern as getTodayReadings above. Chat cap is
  // 30 rows/day so the fetch stays tiny.
  const { data, error } = await supabase
    .from("chat_messages")
    .select("id")
    .eq("user_id", userId)
    .eq("character_id", characterId)
    .eq("role", "user")
    .gte("created_at", startOfTodayUtcIso());
  if (error) {
    console.error(
      `[quota] getTodayChatUserTurns failed: code=${error.code} message=${error.message}`,
    );
    return CHAT_DAILY_LIMIT;
  }
  return data?.length ?? 0;
}

export async function hasReadingQuota(
  supabase: SupabaseClient,
  userId: string,
  characterId: string,
  isPro: boolean = false,
): Promise<boolean> {
  const limit = isPro ? PRO_READING_DAILY_LIMIT : READING_DAILY_LIMIT;
  return (await getTodayReadings(supabase, userId, characterId)) < limit;
}

export async function hasChatQuota(
  supabase: SupabaseClient,
  userId: string,
  characterId: string,
  isPro: boolean = false,
): Promise<boolean> {
  const limit = isPro ? PRO_CHAT_DAILY_LIMIT : CHAT_DAILY_LIMIT;
  return (await getTodayChatUserTurns(supabase, userId, characterId)) < limit;
}
