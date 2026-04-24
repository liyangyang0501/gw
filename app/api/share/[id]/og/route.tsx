import { ImageResponse } from "next/og";
import { createClient } from "@/lib/supabase/server";
import { extractShareQuote, fitQuoteForCard } from "@/lib/share";
import { loadShareFonts } from "@/lib/share-fonts";
import type { DrawnCard } from "@/lib/tarot";
import { cardName } from "@/lib/tarot";
import { DICTS, type Locale } from "@/lib/i18n";

export const runtime = "nodejs";

// 9:16 — fits IG Story, TikTok, 小红书 upright
const WIDTH = 1080;
const HEIGHT = 1920;

// ─────────────────────────────────────────────────────────────
// GET /api/share/[id]/og  →  PNG
//
// Generates the shareable 9:16 card for a single reading. RLS is the
// primary gate (only the owner's session can read their own readings),
// but we also add an explicit user_id match below so a misconfigured
// RLS policy can't accidentally leak one user's card to another. An
// unauthenticated request — or a request for someone else's reading —
// gets a 404 so attackers can't tell "missing" apart from "not yours".
// ─────────────────────────────────────────────────────────────
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return new Response("reading not found", { status: 404 });
  }

  const { data: reading, error } = await supabase
    .from("readings")
    .select("question, spread, interpretation, locale, created_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !reading) {
    return new Response("reading not found", { status: 404 });
  }

  const locale = (reading.locale ?? "en") as Locale;
  const spread = reading.spread as DrawnCard[];
  const rawQuote = extractShareQuote(reading.interpretation, locale);
  const quote = fitQuoteForCard(rawQuote, locale);

  const fonts = await loadShareFonts(locale);

  const date = formatDate(reading.created_at, locale);

  const isZh = locale === "zh";
  const bodyFont = isZh ? "NotoSerifSC" : "Alegreya";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          // ink-0 + warm lamp vignette from the app
          backgroundColor: "#1a130f",
          backgroundImage:
            "radial-gradient(ellipse 80% 60% at 50% 25%, #2e2016 0%, #1a130f 75%)",
          color: "#ebdfca",
          padding: "120px 100px 100px 100px",
          fontFamily: bodyFont,
        }}
      >
        {/* Kicker — tiny label at top */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            letterSpacing: "0.2em",
            fontSize: 22,
            textTransform: "uppercase",
            color: "#8a8070",
          }}
        >
          <AmberStar size={22} />
          <span>{DICTS[locale]["share.og.kicker"]}</span>
          <span style={{ color: "#4e4438" }}>·</span>
          <span>{date}</span>
        </div>

        {/* Three cards */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 40,
            marginTop: 100,
          }}
        >
          {spread.map((d, i) => (
            <ShareCard key={i} drawn={d} locale={locale} />
          ))}
        </div>

        {/* Spacer */}
        <div style={{ flex: 1, display: "flex" }} />

        {/* Quote — the centerpiece */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingLeft: 40,
            paddingRight: 40,
          }}
        >
          {/* Amber accent rule */}
          <div
            style={{
              width: 120,
              height: 2,
              backgroundColor: "#f0a53a",
              opacity: 0.5,
              marginBottom: 50,
            }}
          />
          <div
            style={{
              display: "flex",
              fontStyle: isZh ? "normal" : "italic",
              fontSize: isZh ? 54 : 58,
              lineHeight: 1.45,
              color: "#ebdfca",
              textAlign: "center",
              maxWidth: 880,
              whiteSpace: "pre-wrap",
            }}
          >
            {quote}
          </div>
        </div>

        {/* Spacer */}
        <div style={{ flex: 1, display: "flex" }} />

        {/* Wordmark */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            marginTop: 40,
          }}
        >
          <AmberStar size={30} />
          <span
            style={{
              fontFamily: "Alegreya",
              fontStyle: "italic",
              fontSize: 44,
              letterSpacing: "0.02em",
              color: "#ebdfca",
            }}
          >
            noctua
          </span>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: fonts.map((f) => ({
        name: f.name,
        data: f.data,
        style: f.style,
        weight: f.weight,
      })),
      headers: {
        "Cache-Control": "public, max-age=600, s-maxage=3600",
      },
    },
  );
}

// ─────────────────────────────────────────────────────────────
// Mini card — echoes TarotCard.tsx but stripped of animation, the
// double-border SVG, and font dependencies. Uses only inline CSS boxes
// and a tiny glyph.
// ─────────────────────────────────────────────────────────────
function ShareCard({ drawn, locale }: { drawn: DrawnCard; locale: Locale }) {
  const isZh = locale === "zh";
  const name = cardName(drawn.card, locale);
  const reversed = drawn.reversed;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          width: 220,
          height: 330,
          borderRadius: 4,
          background: "linear-gradient(180deg, #eae1cc 0%, #ddd1b6 100%)",
          border: "1px solid rgba(140, 95, 45, 0.5)",
          boxShadow: "0 0 0 1px rgba(240, 165, 58, 0.2), 0 18px 40px -18px rgba(0,0,0,0.7)",
          padding: "24px 18px",
          color: "#2a1a0e",
          // Unlike the in-app TarotCard, we don't rotate reversed cards
          // here — the share image is one static frame, so flipping the
          // text just makes the card name unreadable. Instead, a small
          // "reversed" badge sits under the card.
        }}
      >
        {/* Numeral */}
        <div
          style={{
            fontFamily: "Alegreya",
            fontSize: 20,
            letterSpacing: "0.15em",
            color: "#5b3d20",
          }}
        >
          {drawn.card.numeral}
        </div>
        {/* Small star motif — skipping the unicode tarot glyph because
            neither Alegreya nor Noto Serif SC cover U+2600+ symbols. */}
        <svg
          width="56"
          height="56"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 2 L13.5 10.5 L22 12 L13.5 13.5 L12 22 L10.5 13.5 L2 12 L10.5 10.5 Z"
            fill="#6a4524"
            opacity="0.5"
          />
        </svg>
        {/* Card name */}
        <div
          style={{
            fontFamily: isZh ? "NotoSerifSC" : "Alegreya",
            fontStyle: isZh ? "normal" : "italic",
            fontSize: isZh ? 28 : 26,
            color: "#2a1a0e",
            textAlign: "center",
            lineHeight: 1.1,
          }}
        >
          {name}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
        }}
      >
        <div
          style={{
            fontSize: 18,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#8a8070",
          }}
        >
          {positionLabel(drawn.position, locale)}
        </div>
        {reversed && (
          <div
            style={{
              fontSize: 16,
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              // wine accent, matching the in-app reversed label
              color: "#9c5545",
            }}
          >
            {isZh ? "逆位" : "reversed"}
          </div>
        )}
      </div>
    </div>
  );
}

function positionLabel(
  position: "past" | "present" | "future",
  locale: Locale,
): string {
  if (locale === "zh") {
    return { past: "过去", present: "当下", future: "未来" }[position];
  }
  return position;
}

// ✦ as an SVG path — Alegreya doesn't include U+2726 and Satori has no
// emoji fallback, so drawing it ourselves keeps it sharp at any size.
function AmberStar({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 2 L13.5 10.5 L22 12 L13.5 13.5 L12 22 L10.5 13.5 L2 12 L10.5 10.5 Z"
        fill="#f0a53a"
      />
    </svg>
  );
}

function formatDate(iso: string, locale: Locale): string {
  const d = new Date(iso);
  try {
    return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(d);
  } catch {
    return d.toDateString();
  }
}
