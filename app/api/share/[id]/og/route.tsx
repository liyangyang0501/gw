import { ImageResponse } from "next/og";
import { promises as fs } from "node:fs";
import { join } from "node:path";
import { createClient } from "@/lib/supabase/server";
import { extractShareQuote, fitQuoteForCard } from "@/lib/share";
import { loadShareFonts } from "@/lib/share-fonts";
import type { DrawnCard } from "@/lib/tarot";
import { cardName } from "@/lib/tarot";
import { hasCardArt } from "@/lib/card-art";
import { DICTS, type Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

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

  // Inline the painted Luna PNGs as base64 data URIs. Satori can fetch
  // <img src="https://…"> from a URL, but Vercel functions calling back
  // into themselves over HTTPS is fragile during cold starts; reading
  // from the public/ folder on disk is deterministic and cacheable.
  const cardArt = await Promise.all(
    spread.map(async (d) => {
      if (!hasCardArt("luna", d.card.id)) return null;
      try {
        const buf = await fs.readFile(
          join(process.cwd(), "public", "cards", "luna", `${d.card.id}.png`),
        );
        return `data:image/png;base64,${buf.toString("base64")}`;
      } catch {
        return null;
      }
    }),
  );

  // Question excerpt for the "asked → answered" pairing under the cards.
  const askedQuote = trimQuestionForCard(reading.question as string, locale);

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
            gap: 32,
            marginTop: 70,
          }}
        >
          {spread.map((d, i) => (
            <ShareCard
              key={i}
              drawn={d}
              locale={locale}
              artDataUri={cardArt[i]}
            />
          ))}
        </div>

        {/* Asked-question excerpt — italic dim, sits like a journal heading
            above Luna's pull-quote so the card reads as "they asked X /
            she said Y" instead of a free-floating wisdom panel. */}
        {askedQuote && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginTop: 60,
              paddingLeft: 60,
              paddingRight: 60,
            }}
          >
            <div
              style={{
                fontSize: 22,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#8a8070",
                marginBottom: 16,
              }}
            >
              {DICTS[locale]["share.og.asked"]}
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: bodyFont,
                fontStyle: isZh ? "normal" : "italic",
                fontSize: isZh ? 32 : 32,
                lineHeight: 1.45,
                color: "#a69a84",
                textAlign: "center",
                maxWidth: 860,
              }}
            >
              &ldquo;{askedQuote}&rdquo;
            </div>
          </div>
        )}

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
              marginBottom: 40,
            }}
          />
          <div
            style={{
              display: "flex",
              fontStyle: isZh ? "normal" : "italic",
              fontSize: isZh ? 50 : 54,
              lineHeight: 1.45,
              color: "#ebdfca",
              textAlign: "center",
              maxWidth: 900,
              whiteSpace: "pre-wrap",
            }}
          >
            {quote || (isZh ? "三张牌。今晚的问题。" : "Three cards. Tonight's question.")}
          </div>
        </div>

        {/* Spacer */}
        <div style={{ flex: 1, display: "flex" }} />

        {/* Wordmark + URL */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
            marginTop: 30,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            <AmberStar size={28} />
            <span
              style={{
                fontFamily: "Alegreya",
                fontStyle: "italic",
                fontSize: 42,
                letterSpacing: "0.02em",
                color: "#ebdfca",
              }}
            >
              noctua
            </span>
          </div>
          <span
            style={{
              fontSize: 18,
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              color: "#6e6452",
            }}
          >
            {new URL(siteUrl()).hostname}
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
// Mini card — mirrors TarotCard.tsx PaintedFace anatomy: edge-to-edge
// ink-wash painting, cream wash at the top behind the numeral, dusk
// wash at the bottom behind the name. The painting is the brand's most
// recognizable visual; the placeholder-box version of this component
// (one star glyph on cream paper) was a wasted impression.
//
// Reversed cards: the in-app card flips 180° to show orientation. Doing
// the same in the share image would put 倒过来的牌名 on the card and
// look broken in a thumbnail; we keep the painting upright and surface
// the orientation in the position label below.
// ─────────────────────────────────────────────────────────────
function ShareCard({
  drawn,
  locale,
  artDataUri,
}: {
  drawn: DrawnCard;
  locale: Locale;
  artDataUri: string | null;
}) {
  const isZh = locale === "zh";
  const name = cardName(drawn.card, locale);
  const reversed = drawn.reversed;
  const W = 280;
  const H = 448;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
      }}
    >
      <div
        style={{
          position: "relative",
          display: "flex",
          width: W,
          height: H,
          borderRadius: 4,
          overflow: "hidden",
          background: "linear-gradient(180deg, #eae1cc 0%, #ddd1b6 100%)",
          border: "1px solid rgba(140, 95, 45, 0.5)",
          boxShadow:
            "0 0 0 1px rgba(240, 165, 58, 0.2), 0 18px 40px -18px rgba(0,0,0,0.7)",
        }}
      >
        {artDataUri && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={artDataUri}
            alt=""
            width={W}
            height={H}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: W,
              height: H,
              objectFit: "cover",
            }}
          />
        )}

        {/* Top cream vignette — lifts the numeral off busy skies. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 110,
            display: "flex",
            background:
              "linear-gradient(to bottom, rgba(234, 225, 204, 0.85) 0%, rgba(234, 225, 204, 0) 100%)",
          }}
        />
        {/* Bottom dusk vignette — paints a readable backdrop for the name. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 130,
            display: "flex",
            background:
              "linear-gradient(to top, rgba(28, 22, 18, 0.78) 0%, rgba(28, 22, 18, 0) 100%)",
          }}
        />

        {/* Numeral — top center on the cream wash. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 22,
            display: "flex",
            justifyContent: "center",
            fontFamily: "Alegreya",
            fontSize: 22,
            letterSpacing: "0.18em",
            color: "#5b3d20",
          }}
        >
          {drawn.card.numeral}
        </div>

        {/* Card name — bottom center on the dusk wash, cream text. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 22,
            display: "flex",
            justifyContent: "center",
            fontFamily: isZh ? "NotoSerifSC" : "Alegreya",
            fontStyle: isZh ? "normal" : "italic",
            fontSize: isZh ? 32 : 30,
            color: "#f3e9d2",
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

// Question excerpt for the share card — keep it short so it doesn't
// compete with Luna's pull-quote below. Different cap from the
// interpretation quote because the question is usually a single
// concrete sentence, not Luna's prose paragraph.
function trimQuestionForCard(q: string | null | undefined, locale: Locale): string {
  if (!q) return "";
  const cleaned = q.replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  const max = locale === "zh" ? 50 : 90;
  if (cleaned.length <= max) return cleaned;
  // Break on the last natural punctuation before the cap.
  const slice = cleaned.slice(0, max);
  const breakRe = locale === "zh" ? /[，。、；？！]/g : /[\s,;?!]/g;
  let lastBreak = -1;
  let m: RegExpExecArray | null;
  while ((m = breakRe.exec(slice)) !== null) lastBreak = m.index;
  const cut = lastBreak > max * 0.5 ? slice.slice(0, lastBreak) : slice;
  return cut.trim() + "…";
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
