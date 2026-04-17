import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLatestDailyCard } from "@/lib/db/daily";
import { sendToMany, type PushSubscriptionRow } from "@/lib/push";
import { CARDS, cardName } from "@/lib/tarot";
import type { Locale } from "@/lib/i18n";

// ─────────────────────────────────────────────────────────────
// GET /api/cron/push-daily
//
// Scheduled to run a few minutes after /api/cron/daily (so the new card
// is already in place). Reads the latest daily_cards row, builds
// locale-appropriate notification payloads, and fans out to every
// push_subscriptions row via web-push. Dead endpoints (404/410 from the
// push service) are removed from the table so we stop retrying them.
//
// Auth: same CRON_SECRET bearer as the daily cron.
// ─────────────────────────────────────────────────────────────

export const runtime = "nodejs";
export const maxDuration = 120;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return new NextResponse("cron is disabled: missing CRON_SECRET", {
      status: 503,
    });
  }
  const auth = request.headers.get("authorization") ?? "";
  if (auth !== `Bearer ${secret}`) {
    return new NextResponse("unauthorized", { status: 401 });
  }

  const admin = createAdminClient();

  const latest = await getLatestDailyCard(admin);
  if (!latest) {
    return NextResponse.json(
      { ok: false, error: "no-daily-card" },
      { status: 404 },
    );
  }
  const card = CARDS.find((c) => c.id === latest.card_id);
  if (!card) {
    return NextResponse.json(
      { ok: false, error: "unknown-card-id" },
      { status: 500 },
    );
  }

  // Pull everyone who opted in. Anonymous Supabase users count; we push
  // per-device not per-person, so having one endpoint per browser is the
  // correct granularity.
  const { data: subs, error } = await admin
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth, locale");
  if (error) {
    console.error("[cron/push-daily] select failed:", error);
    return NextResponse.json(
      { ok: false, error: "db-read-failed" },
      { status: 500 },
    );
  }
  const rows = (subs ?? []) as (PushSubscriptionRow & { locale: Locale })[];

  if (rows.length === 0) {
    return NextResponse.json({
      ok: true,
      date: latest.date,
      sent: 0,
      gone: 0,
      errors: 0,
    });
  }

  const fanOut = rows.map((r) => ({
    ...r,
    payload: {
      title: cardName(card, r.locale),
      body: firstSentence(
        r.locale === "zh" ? latest.interp_zh : latest.interp_en,
      ),
      url: "/daily",
      tag: `noctua-daily-${latest.date}`,
    },
  }));

  const results = await sendToMany(fanOut);

  // Reap dead endpoints so tomorrow's fan-out is smaller.
  const gone = results.filter((r) => r.kind === "gone").map((r) => r.endpoint);
  if (gone.length > 0) {
    await admin.from("push_subscriptions").delete().in("endpoint", gone);
  }

  return NextResponse.json({
    ok: true,
    date: latest.date,
    card_id: latest.card_id,
    sent: results.filter((r) => r.kind === "ok").length,
    gone: gone.length,
    errors: results.filter((r) => r.kind === "error").length,
  });
}

/** First sentence (or <=120 chars) of the interpretation, for the
 *  notification body — push UI truncates aggressively. */
function firstSentence(text: string): string {
  const trimmed = text.trim();
  const m = trimmed.match(/^[\s\S]*?[。！？.!?](?=\s|$|[^\s])/);
  const pick = m ? m[0].trim() : trimmed.slice(0, 120);
  return pick.length > 140 ? pick.slice(0, 139) + "…" : pick;
}
