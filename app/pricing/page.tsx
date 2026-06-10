"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { useAuth } from "@/components/AuthProvider";
import { useLocale } from "@/components/LocaleProvider";
import { track } from "@/lib/analytics";

// One pricing page. Free vs Pro — no decoy tiers. Pro CTA adapts to
// the visitor: anonymous → sign in, free → checkout, pro → portal.
// The page is fully client-rendered because everything below the
// hero depends on auth + subscription state, both of which live in
// the browser.
export default function PricingPage() {
  const { t } = useLocale();
  const { user, isAnonymous, loading } = useAuth();
  const [isPro, setIsPro] = useState(false);
  const [ctaLoading, setCtaLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || isAnonymous) {
      const timer = window.setTimeout(() => setIsPro(false), 0);
      return () => window.clearTimeout(timer);
    }
    fetch("/api/stripe/status")
      .then((r) => r.json())
      .then((d: { isPro: boolean }) => setIsPro(d.isPro))
      .catch(() => {});
  }, [user, isAnonymous]);

  async function handleUpgrade() {
    setCtaLoading(true);
    setError(null);
    track("pro_upgrade_clicked", { surface: "reading" }); // pricing surface conflates here for now
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      if (!res.ok) throw new Error(String(res.status));
      const { url } = (await res.json()) as { url: string };
      window.location.href = url;
    } catch {
      setError(t("pro.upgrade.error"));
      setCtaLoading(false);
    }
  }

  async function handleManage() {
    setCtaLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      if (!res.ok) throw new Error(String(res.status));
      const { url } = (await res.json()) as { url: string };
      window.location.href = url;
    } catch {
      setError(t("pro.upgrade.error"));
      setCtaLoading(false);
    }
  }

  // Decide the Pro card's CTA based on visitor state.
  let proCta: React.ReactNode;
  if (loading) {
    proCta = (
      <button type="button" disabled className="btn-ink opacity-40">
        …
      </button>
    );
  } else if (!user || isAnonymous) {
    proCta = (
      <Link
        href="/auth/signin?next=/pricing"
        className="btn-ink"
        onClick={() => track("pro_upgrade_clicked", { surface: "reading" })}
      >
        {t("pricing.cta.signin")}
      </Link>
    );
  } else if (isPro) {
    proCta = (
      <button
        type="button"
        onClick={() => void handleManage()}
        disabled={ctaLoading}
        className="btn-ghost disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {ctaLoading ? t("pro.upgrade.loading") : t("pro.manage")}
      </button>
    );
  } else {
    proCta = (
      <button
        type="button"
        onClick={() => void handleUpgrade()}
        disabled={ctaLoading}
        className="btn-ink disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {ctaLoading ? t("pro.upgrade.loading") : t("pro.upgrade.cta")}
      </button>
    );
  }

  return (
    <>
      <header className="app-shell-header w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </header>

      <main className="pricing-workspace flex-1 px-5 pb-20 mx-auto w-full max-w-[1040px] pt-8 sm:pt-12">
        {/* Hero */}
        <div className="pricing-hero text-center mb-10 sm:mb-12">
          <p className="font-label text-[10px] tracking-[0.3em] text-[var(--color-amber)] uppercase mb-4">
            ✦ {t("pricing.kicker")}
          </p>
          <h1
            className="font-display italic text-[var(--color-paper)] leading-[1.1] mb-4"
            style={{ fontSize: "clamp(2rem, 6vw, 3rem)" }}
          >
            {t("pricing.title")}
          </h1>
          <p
            className="text-[var(--color-paper-dim)] mx-auto"
            style={{
              fontSize: "1.05rem",
              lineHeight: 1.6,
              maxWidth: 520,
            }}
          >
            {t("pricing.subtitle")}
          </p>
        </div>

        {/* Two tier cards */}
        <div className="pricing-tiers grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 mb-12">
          {/* Free */}
          <TierCard
            kicker={t("pricing.free.kicker")}
            name={t("pricing.free.name")}
            price="$0"
            priceSuffix={t("pricing.free.price_suffix")}
            tagline={t("pricing.free.tagline")}
            features={[
              t("pricing.free.feat.readings"),
              t("pricing.free.feat.chats"),
              t("pricing.free.feat.daily"),
              t("pricing.free.feat.saved"),
            ]}
            footer={
              <p className="font-label text-[10px] tracking-[0.18em] uppercase text-[var(--color-paper-faint)]">
                {t("pricing.free.footer")}
              </p>
            }
          />

          {/* Pro */}
          <TierCard
            highlight
            kicker={t("pricing.pro.kicker")}
            name={t("pricing.pro.name")}
            price="$8"
            priceSuffix={t("pricing.pro.price_suffix")}
            tagline={t("pricing.pro.tagline")}
            features={[
              t("pricing.pro.feat.readings"),
              t("pricing.pro.feat.chats"),
              t("pricing.pro.feat.kai"),
              t("pricing.pro.feat.cancel"),
            ]}
            footer={
              <>
                {proCta}
                {error && (
                  <p
                    className="font-label text-[10px] mt-3"
                    style={{ color: "var(--color-wine)" }}
                  >
                    {error}
                  </p>
                )}
              </>
            }
          />
        </div>

        {/* FAQ */}
        <section className="pricing-faq max-w-[640px] mx-auto">
          <h2
            className="font-display italic text-center text-[var(--color-paper)] mb-8"
            style={{ fontSize: "1.5rem" }}
          >
            {t("pricing.faq.title")}
          </h2>
          <dl className="flex flex-col gap-6">
            {[
              ["pricing.faq.renew.q", "pricing.faq.renew.a"],
              ["pricing.faq.cancel.q", "pricing.faq.cancel.a"],
              ["pricing.faq.data.q", "pricing.faq.data.a"],
              ["pricing.faq.charge.q", "pricing.faq.charge.a"],
            ].map(([q, a]) => (
              <div
                key={q}
                className="pb-6"
                style={{ borderBottom: "1px solid var(--color-line)" }}
              >
                <dt
                  className="text-[var(--color-paper)] mb-2"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontStyle: "italic",
                    fontSize: "1.05rem",
                  }}
                >
                  {t(q as Parameters<typeof t>[0])}
                </dt>
                <dd
                  className="text-[var(--color-paper-dim)]"
                  style={{ fontSize: "0.95rem", lineHeight: 1.6 }}
                >
                  {t(a as Parameters<typeof t>[0])}
                </dd>
              </div>
            ))}
          </dl>

          <p
            className="font-label text-[10px] tracking-[0.18em] uppercase text-[var(--color-paper-faint)] text-center mt-12"
            style={{ lineHeight: 1.8 }}
          >
            {t("pricing.legal.stripe")}
            <br />
            <Link
              href="/privacy"
              className="underline decoration-dotted underline-offset-4 hover:text-[var(--color-paper)] transition-colors"
            >
              {t("pricing.legal.privacy")}
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}

function TierCard({
  highlight,
  kicker,
  name,
  price,
  priceSuffix,
  tagline,
  features,
  footer,
}: {
  highlight?: boolean;
  kicker: string;
  name: string;
  price: string;
  priceSuffix: string;
  tagline: string;
  features: string[];
  footer: React.ReactNode;
}) {
  return (
    <div
      className={highlight ? "tier-card tier-card--highlight rounded-[6px] p-6 sm:p-7 flex flex-col" : "tier-card rounded-[6px] p-6 sm:p-7 flex flex-col"}
      style={{
        background: highlight
          ? "oklch(20% 0.018 52)"
          : "oklch(18% 0.015 50)",
        border: highlight
          ? "1px solid var(--color-amber-deep)"
          : "1px solid var(--color-line)",
        boxShadow: highlight
          ? "0 0 0 1px oklch(60% 0.12 65 / 0.15), 0 30px 60px -30px oklch(0% 0 0 / 0.6)"
          : "none",
      }}
    >
      <p
        className="font-label text-[10px] tracking-[0.3em] uppercase mb-3"
        style={{
          color: highlight ? "var(--color-amber)" : "var(--color-paper-faint)",
        }}
      >
        ✦ {kicker}
      </p>
      <h3
        className="font-display italic text-[var(--color-paper)] mb-5"
        style={{ fontSize: "1.7rem" }}
      >
        {name}
      </h3>
      <div className="flex items-baseline gap-2 mb-4">
        <span
          className="font-display text-[var(--color-paper)]"
          style={{ fontSize: "2.35rem", lineHeight: 1, letterSpacing: 0 }}
        >
          {price}
        </span>
        <span
          className="text-[var(--color-paper-faint)]"
          style={{ fontSize: "0.9rem" }}
        >
          {priceSuffix}
        </span>
      </div>
      <p
        className="text-[var(--color-paper-dim)] mb-7"
        style={{ fontSize: "0.95rem", lineHeight: 1.55 }}
      >
        {tagline}
      </p>

      <ul className="flex flex-col gap-3 mb-8 flex-1">
        {features.map((f) => (
          <li
            key={f}
            className="flex items-start gap-3 text-[var(--color-paper-dim)]"
            style={{ fontSize: "0.95rem", lineHeight: 1.5 }}
          >
            <span
              className="shrink-0 mt-1"
              style={{
                color: highlight
                  ? "var(--color-amber)"
                  : "var(--color-paper-faint)",
                fontSize: "0.9rem",
              }}
            >
              ✦
            </span>
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-col items-start">{footer}</div>
    </div>
  );
}
