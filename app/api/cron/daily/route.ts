import { NextResponse, type NextRequest } from "next/server";
import { getLLMClient, ROLEPLAY_LLM_MODEL } from "@/lib/llm";
import { createAdminClient } from "@/lib/supabase/admin";
import { todayUtcDate } from "@/lib/db/daily";
import { CARDS, type TarotCard } from "@/lib/tarot";
import {
  systemPromptFor,
  postHistoryHintFor,
  DEFAULT_CHARACTER_ID,
} from "@/lib/characters";
import {
  buildDailyUserPrompt,
  withPostHistoryHint,
} from "@/lib/characters/types";
import type { Locale } from "@/lib/i18n";

// ─────────────────────────────────────────────────────────────
// GET /api/cron/daily
//
// Invoked once per day by Vercel Cron (see vercel.json). Picks today's
// card, generates EN + ZH interpretations, and writes one row to
// daily_cards. Idempotent on the date primary key — if you invoke it
// twice on the same UTC day you just overwrite.
//
// Auth: Vercel Cron automatically attaches Authorization: Bearer <CRON_SECRET>
// based on the project env var; we check that header and 401 anything
// else. Without CRON_SECRET set in the env the endpoint refuses to run
// at all, so a missing env var fails closed instead of opening the
// endpoint to the public internet.
// ─────────────────────────────────────────────────────────────

export const runtime = "nodejs";
// Generating two completions can easily push past Next's default 10s
// execution limit on Vercel. Lift it explicitly.
export const maxDuration = 300;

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

  // Allow force re-generation via ?force=1 — useful when you want to
  // re-roll the card after a bad LLM output.
  const force = request.nextUrl.searchParams.get("force") === "1";
  const date = todayUtcDate();
  const admin = createAdminClient();

  if (!force) {
    const { data: existing } = await admin
      .from("daily_cards")
      .select("date")
      .eq("date", date)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({
        ok: true,
        date,
        skipped: "already-exists",
      });
    }
  }

  // Pick a card. Deterministic-ish: random pull from the 22 majors with
  // a 30% chance of reversed (same ratio as a user's draw). For variety
  // we avoid repeating yesterday's card; falling through is fine if the
  // table is empty.
  const yesterday = await admin
    .from("daily_cards")
    .select("card_id")
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle();
  const pool = yesterday.data?.card_id
    ? CARDS.filter((c) => c.id !== yesterday.data!.card_id)
    : CARDS;
  const card = pool[Math.floor(Math.random() * pool.length)];
  const reversed = Math.random() < 0.3;

  let interp_en: string, interp_zh: string;
  try {
    [interp_en, interp_zh] = await Promise.all([
      generateInterpretation(card, reversed, "en"),
      generateInterpretation(card, reversed, "zh"),
    ]);
  } catch (err) {
    console.error("[cron/daily] LLM call failed:", err);
    return NextResponse.json(
      { ok: false, error: "llm-failed" },
      { status: 502 },
    );
  }

  const { error } = await admin
    .from("daily_cards")
    .upsert(
      {
        date,
        card_id: card.id,
        reversed,
        interp_en,
        interp_zh,
      },
      { onConflict: "date" },
    );

  if (error) {
    console.error("[cron/daily] upsert failed:", error);
    return NextResponse.json(
      { ok: false, error: "db-write-failed" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    date,
    card_id: card.id,
    reversed,
  });
}

async function generateInterpretation(
  card: TarotCard,
  reversed: boolean,
  locale: Locale,
): Promise<string> {
  const cardName = locale === "zh" ? card.nameZh : card.name;
  const keywords =
    locale === "zh"
      ? reversed
        ? card.reversedKeywordsZh
        : card.keywordsZh
      : reversed
        ? card.reversedKeywords
        : card.keywords;

  const messages = withPostHistoryHint(
    [
      {
        role: "system" as const,
        content: systemPromptFor(DEFAULT_CHARACTER_ID, "daily", locale),
      },
      {
        role: "user" as const,
        content: buildDailyUserPrompt(
          card.id,
          cardName,
          card.numeral,
          reversed,
          keywords,
          locale,
        ),
      },
    ],
    postHistoryHintFor(DEFAULT_CHARACTER_ID, locale),
  );

  const res = await getLLMClient().chat.completions.create({
    model: ROLEPLAY_LLM_MODEL,
    temperature: 0.85,
    messages,
  });
  const text = res.choices[0]?.message?.content?.trim();
  if (!text) throw new Error("empty LLM response");
  return text;
}
