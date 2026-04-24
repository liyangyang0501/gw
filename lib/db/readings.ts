// Client-side DB helpers for readings + messages. All operations go through
// the Supabase browser client so RLS policies enforce that users can only
// touch their own rows.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { DrawnCard } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";
import type { ChatMessage } from "@/lib/characters/types";

export type ReadingRow = {
  id: string;
  user_id: string;
  question: string;
  spread: DrawnCard[];
  interpretation: string | null;
  locale: Locale;
  /** Which reader did this reading. Migration 004 backfilled "luna" for
   *  all historical rows and made the column NOT NULL with DEFAULT 'luna'. */
  character_id: string;
  status: "pending" | "complete" | "failed";
  created_at: string;
  updated_at: string;
};

export type MessageRow = {
  id: string;
  reading_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

/** Create a new reading row in the `pending` state. Returns the new row's id. */
export async function createReading(
  supabase: SupabaseClient,
  input: {
    user_id: string;
    question: string;
    spread: DrawnCard[];
    locale: Locale;
    /** Reader doing the reading. Defaults to 'luna' via DB column default
     *  so existing call sites don't need to pass it yet. */
    character_id?: string;
  },
): Promise<string | null> {
  const { data, error } = await supabase
    .from("readings")
    .insert({
      user_id: input.user_id,
      question: input.question,
      spread: input.spread,
      locale: input.locale,
      character_id: input.character_id ?? "luna",
      status: "pending",
    })
    .select("id")
    .single();

  if (error) {
    console.error("[db] createReading failed:", error);
    return null;
  }
  return data.id as string;
}

/** Commit the opening interpretation and flip status to complete. */
export async function finalizeReading(
  supabase: SupabaseClient,
  readingId: string,
  interpretation: string,
): Promise<void> {
  const { error } = await supabase
    .from("readings")
    .update({ interpretation, status: "complete" })
    .eq("id", readingId);
  if (error) console.error("[db] finalizeReading failed:", error);
}

/** Retell: overwrite interpretation + locale + clear follow-up messages. */
export async function retellReading(
  supabase: SupabaseClient,
  readingId: string,
  newInterpretation: string,
  newLocale: Locale,
): Promise<void> {
  // Wipe existing follow-ups — they were written against the old voice.
  const { error: delErr } = await supabase
    .from("messages")
    .delete()
    .eq("reading_id", readingId);
  if (delErr) console.error("[db] retellReading delete messages failed:", delErr);

  const { error } = await supabase
    .from("readings")
    .update({ interpretation: newInterpretation, locale: newLocale })
    .eq("id", readingId);
  if (error) console.error("[db] retellReading update failed:", error);
}

export async function insertMessage(
  supabase: SupabaseClient,
  readingId: string,
  msg: ChatMessage,
): Promise<void> {
  const { error } = await supabase.from("messages").insert({
    reading_id: readingId,
    role: msg.role,
    content: msg.content,
  });
  if (error) console.error("[db] insertMessage failed:", error);
}

export async function listReadings(
  supabase: SupabaseClient,
  userId: string,
): Promise<ReadingRow[]> {
  const { data, error } = await supabase
    .from("readings")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "complete")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[db] listReadings failed:", error);
    return [];
  }
  return (data ?? []) as ReadingRow[];
}

/** Most recent completed reading for (user, character), or null if none.
 *  Used by /chat to render a small "from your last reading" strip at the
 *  top of the thread so Luna's chat replies don't feel disconnected from
 *  the spread the user just drew. Mirrors the server-side bridge query
 *  in /api/chat/free/route.ts. */
export async function getLatestReading(
  supabase: SupabaseClient,
  userId: string,
  characterId: string,
): Promise<ReadingRow | null> {
  const { data, error } = await supabase
    .from("readings")
    .select("*")
    .eq("user_id", userId)
    .eq("character_id", characterId)
    .eq("status", "complete")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) {
    console.error("[db] getLatestReading failed:", error);
    return null;
  }
  return (data as ReadingRow) ?? null;
}

export async function getReading(
  supabase: SupabaseClient,
  id: string,
): Promise<ReadingRow | null> {
  const { data, error } = await supabase
    .from("readings")
    .select("*")
    .eq("id", id)
    .single();
  if (error) {
    console.error("[db] getReading failed:", error);
    return null;
  }
  return data as ReadingRow;
}

export async function listMessages(
  supabase: SupabaseClient,
  readingId: string,
): Promise<MessageRow[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("reading_id", readingId)
    .order("created_at", { ascending: true });
  if (error) {
    console.error("[db] listMessages failed:", error);
    return [];
  }
  return (data ?? []) as MessageRow[];
}
