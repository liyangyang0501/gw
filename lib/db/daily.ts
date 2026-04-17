import type { SupabaseClient } from "@supabase/supabase-js";

// Daily card row is written once per calendar day by the cron that hits
// /api/cron/daily, and read publicly by /daily (public RLS policy).

export type DailyCardRow = {
  date: string; // YYYY-MM-DD
  card_id: string;
  reversed: boolean;
  interp_en: string;
  interp_zh: string;
  created_at: string;
};

/** "YYYY-MM-DD" in UTC — the canonical bucket for a daily card. */
export function todayUtcDate(): string {
  const d = new Date();
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export async function getDailyCard(
  supabase: SupabaseClient,
  date: string,
): Promise<DailyCardRow | null> {
  const { data, error } = await supabase
    .from("daily_cards")
    .select("*")
    .eq("date", date)
    .maybeSingle();
  if (error) {
    console.error("[db] getDailyCard failed:", error);
    return null;
  }
  return (data as DailyCardRow | null) ?? null;
}

/**
 * Returns the most recently generated daily card, whatever its date is.
 * Useful as a graceful fallback for users who open /daily before the
 * day's cron has run (or when the cron failed outright).
 */
export async function getLatestDailyCard(
  supabase: SupabaseClient,
): Promise<DailyCardRow | null> {
  const { data, error } = await supabase
    .from("daily_cards")
    .select("*")
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) {
    console.error("[db] getLatestDailyCard failed:", error);
    return null;
  }
  return (data as DailyCardRow | null) ?? null;
}
