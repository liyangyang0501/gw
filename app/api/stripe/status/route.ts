import { createClient } from "@/lib/supabase/server";
import { isProUser } from "@/lib/db/subscriptions";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ isPro: false });

  const pro = await isProUser(supabase, user.id);
  return Response.json({ isPro: pro });
}
