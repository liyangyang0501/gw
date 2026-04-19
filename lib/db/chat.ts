// Client-side DB helpers for the free-form /chat surface. These go
// through the browser Supabase client so RLS enforces per-user isolation.
// The reading-follow-up thread lives in `messages` (see readings.ts) —
// don't confuse the two.

import type { SupabaseClient } from "@supabase/supabase-js";

export type ChatMessageRow = {
  id: string;
  user_id: string;
  character_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

/** Load the full thread for (user, character), oldest first. */
export async function listChatMessages(
  supabase: SupabaseClient,
  userId: string,
  characterId: string,
): Promise<ChatMessageRow[]> {
  const { data, error } = await supabase
    .from("chat_messages")
    .select("*")
    .eq("user_id", userId)
    .eq("character_id", characterId)
    .order("created_at", { ascending: true });
  if (error) {
    console.error(
      `[db] listChatMessages failed: code=${error.code} message=${error.message} details=${error.details ?? ""} hint=${error.hint ?? ""}`,
    );
    return [];
  }
  return (data ?? []) as ChatMessageRow[];
}

export async function insertChatMessage(
  supabase: SupabaseClient,
  input: {
    user_id: string;
    character_id: string;
    role: "user" | "assistant";
    content: string;
  },
): Promise<void> {
  const { error } = await supabase.from("chat_messages").insert(input);
  if (error) {
    console.error(
      `[db] insertChatMessage failed: code=${error.code} message=${error.message} details=${error.details ?? ""} hint=${error.hint ?? ""}`,
    );
  }
}

/** Gate check for /chat access: has the user completed at least one
 *  reading? We require a completed reading with this character —
 *  "break the ice through divination first" is per-character. */
export async function hasCompletedReading(
  supabase: SupabaseClient,
  userId: string,
  characterId: string,
): Promise<boolean> {
  // Plain `select id limit 1` is friendlier under RLS than head+count —
  // some PostgREST/policy combinations reject head-only counts while
  // happily returning a row for the same filter.
  const { data, error } = await supabase
    .from("readings")
    .select("id")
    .eq("user_id", userId)
    .eq("character_id", characterId)
    .eq("status", "complete")
    .limit(1);
  if (error) {
    console.error(
      `[db] hasCompletedReading failed: code=${error.code} message=${error.message} details=${error.details ?? ""} hint=${error.hint ?? ""}`,
    );
    return false;
  }
  return (data?.length ?? 0) > 0;
}

export async function clearChatHistory(
  supabase: SupabaseClient,
  userId: string,
  characterId: string,
): Promise<void> {
  const { error } = await supabase
    .from("chat_messages")
    .delete()
    .eq("user_id", userId)
    .eq("character_id", characterId);
  if (error) {
    console.error(
      `[db] clearChatHistory failed: code=${error.code} message=${error.message} details=${error.details ?? ""} hint=${error.hint ?? ""}`,
    );
  }
}
