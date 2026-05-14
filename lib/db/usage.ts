// Server-side helpers for the per-user daily LLM token budget.
// All writes go through the service-role admin client so we can tally
// usage for users regardless of their session state, and so users can't
// tamper with their own counters.

import { createAdminClient } from "@/lib/supabase/admin";

/** Daily token ceiling per user. Override via env if you want to loosen
 *  or tighten the budget without a deploy. */
export const DAILY_TOKEN_BUDGET = parseInt(
  process.env.DAILY_TOKEN_BUDGET ?? "30000",
  10,
);

/** Pro-tier token ceiling — high enough that the cap never trips in
 *  realistic use (100 readings + 100 chats fit comfortably inside 1M
 *  tokens), but still a hard backstop against runaway cost from a
 *  rogue/automated account. */
export const PRO_DAILY_TOKEN_BUDGET = parseInt(
  process.env.PRO_DAILY_TOKEN_BUDGET ?? "1000000",
  10,
);

function todayUtc(): string {
  // YYYY-MM-DD in UTC. Matches the table's `date` column default.
  return new Date().toISOString().slice(0, 10);
}

/** Look up today's token total for a user. Returns 0 if no row yet. */
export async function getTodayTokens(userId: string): Promise<number> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("usage_daily")
    .select("prompt_tokens, completion_tokens")
    .eq("user_id", userId)
    .eq("date", todayUtc())
    .maybeSingle();
  if (error) {
    console.error("[usage] getTodayTokens failed:", error);
    // Fail open — a DB hiccup shouldn't lock users out. Global LiteLLM
    // budget is the hard backstop.
    return 0;
  }
  if (!data) return 0;
  return (data.prompt_tokens ?? 0) + (data.completion_tokens ?? 0);
}

/** Returns true if the user still has budget remaining for today. */
export async function hasBudgetRemaining(
  userId: string,
  isPro: boolean = false,
): Promise<boolean> {
  const used = await getTodayTokens(userId);
  const budget = isPro ? PRO_DAILY_TOKEN_BUDGET : DAILY_TOKEN_BUDGET;
  return used < budget;
}

/** Add prompt + completion tokens to today's counter. Upserts on (user, date). */
export async function recordUsage(
  userId: string,
  promptTokens: number,
  completionTokens: number,
): Promise<void> {
  if (promptTokens <= 0 && completionTokens <= 0) return;

  const admin = createAdminClient();
  const date = todayUtc();

  // Read-modify-write. Supabase doesn't expose a native atomic increment
  // without an RPC; a single-row upsert with summed values is fine given
  // our request volume per user. If we ever see contention, promote this
  // to a SECURITY DEFINER function with `update ... set tokens = tokens + N`.
  const { data: existing } = await admin
    .from("usage_daily")
    .select("prompt_tokens, completion_tokens")
    .eq("user_id", userId)
    .eq("date", date)
    .maybeSingle();

  const nextPrompt = (existing?.prompt_tokens ?? 0) + Math.max(0, promptTokens);
  const nextCompletion =
    (existing?.completion_tokens ?? 0) + Math.max(0, completionTokens);

  const { error } = await admin.from("usage_daily").upsert(
    {
      user_id: userId,
      date,
      prompt_tokens: nextPrompt,
      completion_tokens: nextCompletion,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,date" },
  );
  if (error) console.error("[usage] recordUsage failed:", error);
}

/** Char-length → rough token estimate fallback, for when the LLM response
 *  doesn't include usage (e.g. some LiteLLM backends drop stream_options).
 *  CJK chars count ~1 token each; English averages ~0.25 tokens per char.
 *  A blended `chars / 3` is within ~20% for mixed content, good enough
 *  for a budget guard. */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / 3);
}
