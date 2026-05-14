import { randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

// 96 bits of entropy is plenty for an unguessable URL token; base64url
// keeps it 16 chars instead of 24 hex chars, so the share URL stays
// short enough to look intentional rather than machine-generated.
export function generateShareToken(): string {
  return randomBytes(12).toString("base64url");
}

/** Returns the existing share token for a reading, or creates one and
 *  returns it. Idempotent: calling twice yields the same token.
 *  Caller must verify ownership before invoking. */
export async function getOrCreateShareToken(
  supabase: SupabaseClient,
  readingId: string,
  userId: string,
): Promise<string | null> {
  const { data: existing, error: readErr } = await supabase
    .from("readings")
    .select("share_token")
    .eq("id", readingId)
    .eq("user_id", userId)
    .maybeSingle();
  if (readErr || !existing) return null;
  if (existing.share_token) return existing.share_token as string;

  const token = generateShareToken();
  const { error: writeErr } = await supabase
    .from("readings")
    .update({ share_token: token })
    .eq("id", readingId)
    .eq("user_id", userId);
  if (writeErr) {
    console.error("[share] failed to write share_token:", writeErr);
    return null;
  }
  return token;
}
