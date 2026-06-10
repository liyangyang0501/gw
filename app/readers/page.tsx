"use client";

import Image from "next/image";
import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { useLocale } from "@/components/LocaleProvider";

export default function ReadersPage() {
  const { t } = useLocale();

  return (
    <>
      <header className="app-shell-header w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </header>

      <main className="readers-workspace">
        <section className="readers-page-head">
          <h1 className="font-display italic text-[var(--color-paper)]">
            {t("readers.section.heading")}
          </h1>
          <p>{t("readers.section.label")}</p>
        </section>

        <section className="reader-station-card reader-station-card--luna">
          <div className="reader-station-card__art">
            <div className="reader-station-card__lamp" aria-hidden />
            <Image
              src="/readers/luna.jpg"
              alt="Luna"
              width={420}
              height={525}
              priority
            />
          </div>
          <div className="reader-station-card__copy">
            <p className="font-label">● {t("readers.luna.status")}</p>
            <h2 className="font-display italic">{t("readers.luna.name")}</h2>
            <span>{t("readers.luna.tagline")}</span>
            <p>{t("readers.luna.bio")}</p>
            <div className="reader-station-card__tags" aria-hidden>
              <span>Clarity</span>
              <span>Emotions</span>
              <span>Guidance</span>
            </div>
            <Link href="/reading/new" className="btn-ink">
              {t("readers.luna.cta")}
            </Link>
          </div>
        </section>

        <section className="reader-station-card reader-station-card--kai">
          <div className="reader-station-card__art reader-station-card__art--dim">
            <div className="reader-station-card__chair" aria-hidden />
          </div>
          <div className="reader-station-card__copy">
            <p className="font-label">{t("readers.kai.status")}</p>
            <h2 className="font-display italic">{t("readers.kai.name")}</h2>
            <span>{t("readers.kai.tagline")}</span>
            <p>{t("readers.kai.teaser.body")}</p>
            <div className="reader-station-card__tags" aria-hidden>
              <span>Action</span>
              <span>Decisions</span>
              <span>Direction</span>
            </div>
            <button type="button" className="btn-ghost" disabled>
              {t("readers.kai.cta_disabled")}
            </button>
          </div>
        </section>

        <p className="readers-page-note font-label">
          {t("readers.house_note")}
        </p>
      </main>
    </>
  );
}
