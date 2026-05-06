import type { SupabaseClient } from "@supabase/supabase-js";

export async function isProUser(
  supabase: SupabaseClient,
  userId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return false;
  return data.status === "active" || data.status === "trialing";
}
