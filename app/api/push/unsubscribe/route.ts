import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST /api/push/unsubscribe  Body: { endpoint }
//
// Deletes the row for the given endpoint — but only if it belongs to
// the calling user (RLS enforces that). Not an error if the row is
// already gone.
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  let body: { endpoint?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid-json" }, { status: 400 });
  }
  if (!body.endpoint) {
    return NextResponse.json({ error: "missing-endpoint" }, { status: 400 });
  }

  const { error } = await supabase
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", body.endpoint);

  if (error) {
    console.error("[push/unsubscribe] delete failed:", error);
    return NextResponse.json({ error: "db-delete-failed" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
