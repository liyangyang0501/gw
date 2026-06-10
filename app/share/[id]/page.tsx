import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/site";
import { DICTS, type Locale } from "@/lib/i18n";
import { cardName, type DrawnCard } from "@/lib/tarot";
import { extractShareQuote, fitQuoteForCard } from "@/lib/share";

// Public share page reached when someone opens a shared reading link.
// Renders the reading without auth — the share_token is the gate. The
// page is intentionally minimal: it shows the reading like a museum
// card, then a single CTA to send the visitor back to Noctua.

type Params = { id: string };

async function loadReading(token: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("readings")
    .select("question, spread, interpretation, locale, created_at")
    .eq("share_token", token)
    .maybeSingle();
  return data as
    | {
        question: string;
        spread: DrawnCard[];
        interpretation: string | null;
        locale: string | null;
        created_at: string;
      }
    | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id: token } = await params;
  const reading = await loadReading(token);
  if (!reading) {
    return { title: "Noctua" };
  }
  const locale = (reading.locale ?? "en") as Locale;
  const t = (key: keyof typeof DICTS.en) => DICTS[locale][key];
  const ogUrl = `${siteUrl()}/api/share/${token}/og`;
  const pageUrl = `${siteUrl()}/share/${token}`;
  const quote =
    fitQuoteForCard(extractShareQuote(reading.interpretation, locale), locale) ||
    t("share.og.kicker");
  return {
    title: `${t("share.og.kicker")} — Noctua`,
    description: quote,
    openGraph: {
      title: t("share.og.kicker"),
      description: quote,
      url: pageUrl,
      siteName: "Noctua",
      images: [{ url: ogUrl, width: 1080, height: 1920 }],
      locale: locale === "zh" ? "zh_CN" : "en_US",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: t("share.og.kicker"),
      description: quote,
      images: [ogUrl],
    },
  };
}

export default async function SharePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id: token } = await params;
  const reading = await loadReading(token);
  if (!reading) notFound();

  const locale = (reading.locale ?? "en") as Locale;
  const isZh = locale === "zh";
  const t = (key: keyof typeof DICTS.en) => DICTS[locale][key];

  const dateLabel = new Intl.DateTimeFormat(isZh ? "zh-CN" : "en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(reading.created_at));

  return (
    <main
      className="min-h-screen w-full flex-1 flex flex-col items-center px-5 sm:px-8 py-12 sm:py-20"
      style={{
        background: "var(--color-bg)",
        color: "var(--color-paper)",
      }}
    >
      <div className="w-full max-w-[640px] flex flex-col items-center">
        {/* Kicker */}
        <p className="font-label text-[10px] tracking-[0.3em] text-[var(--color-paper-faint)] uppercase mb-3">
          ✦ {t("share.og.kicker")} · {dateLabel}
        </p>

        {/* Question */}
        <h1
          className="font-display italic text-center text-[var(--color-paper)] mb-10"
          style={{ fontSize: "clamp(1.5rem, 5vw, 2rem)", lineHeight: 1.35 }}
        >
          &ldquo;{reading.question}&rdquo;
        </h1>

        {/* Three cards row */}
        <div className="flex justify-center gap-3 sm:gap-5 mb-10 flex-wrap">
          {reading.spread.map((d, i) => {
            const name = cardName(d.card, locale);
            const pos = isZh
              ? { past: "过去", present: "当下", future: "未来" }[d.position]
              : d.position;
            return (
              <div
                key={i}
                className="flex flex-col items-center"
                style={{ width: 110 }}
              >
                <div
                  className="rounded-[3px] mb-2 flex items-center justify-center text-center px-2"
                  style={{
                    width: 110,
                    height: 176,
                    background:
                      "linear-gradient(180deg, oklch(26% 0.022 54) 0%, oklch(20% 0.018 52) 100%)",
                    border: "1px solid var(--color-line)",
                    color: "var(--color-paper)",
                    fontFamily: isZh ? "var(--font-body)" : "var(--font-display)",
                    fontStyle: isZh ? "normal" : "italic",
                    fontSize: 15,
                    lineHeight: 1.2,
                  }}
                >
                  {name}
                </div>
                <p className="font-label text-[9px] tracking-[0.2em] uppercase text-[var(--color-paper-faint)]">
                  {pos}
                </p>
                {d.reversed && (
                  <p
                    className="font-label text-[9px] tracking-[0.15em] uppercase mt-0.5"
                    style={{ color: "var(--color-wine)" }}
                  >
                    {isZh ? "逆位" : "reversed"}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Interpretation */}
        {reading.interpretation && (
          <div
            className="w-full text-[var(--color-paper-dim)] mb-12 whitespace-pre-wrap"
            style={{ fontSize: "1rem", lineHeight: 1.75 }}
          >
            {reading.interpretation}
          </div>
        )}

        {/* CTA */}
        <div
          className="w-full flex flex-col items-center pt-10"
          style={{ borderTop: "1px solid var(--color-line)" }}
        >
          <p
            className="text-[var(--color-paper-dim)] text-center mb-5"
            style={{ fontSize: "0.95rem", lineHeight: 1.6, maxWidth: 420 }}
          >
            {t("share.page.cta_body")}
          </p>
          <Link
            href="/?utm_source=share&utm_medium=link"
            className="btn-ink"
          >
            {t("share.page.cta")}
          </Link>
          <p className="font-label text-[9px] tracking-[0.3em] uppercase text-[var(--color-paper-faint)] mt-8">
            mynoctua.com
          </p>
        </div>
      </div>
    </main>
  );
}
