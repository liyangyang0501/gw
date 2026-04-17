import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST /api/push/subscribe
// Body: { endpoint, p256dh, auth, locale, user_agent? }
//
// Upserts the current user's push subscription. Idempotent: if the same
// endpoint already exists (same browser re-subscribing) the row's locale
// + user_agent are refreshed. user_id is always set from the server-side
// Supabase client's auth, not the request body — never trust the client
// to tell us whose subscription this is.
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  let body: {
    endpoint?: string;
    p256dh?: string;
    auth?: string;
    locale?: string;
    user_agent?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid-json" }, { status: 400 });
  }

  if (!body.endpoint || !body.p256dh || !body.auth) {
    return NextResponse.json(
      { error: "missing-fields" },
      { status: 400 },
    );
  }

  const locale = body.locale === "zh" ? "zh" : "en";

  // onConflict on `endpoint` because that's the natural uniqueness —
  // the same browser will hand back the same endpoint each time.
  const { error } = await supabase
    .from("push_subscriptions")
    .upsert(
      {
        user_id: user.id,
        endpoint: body.endpoint,
        p256dh: body.p256dh,
        auth: body.auth,
        locale,
        user_agent: body.user_agent ?? null,
      },
      { onConflict: "endpoint" },
    );

  if (error) {
    console.error("[push/subscribe] upsert failed:", error);
    return NextResponse.json({ error: "db-write-failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
