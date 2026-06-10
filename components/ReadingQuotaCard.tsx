"use client";

import { useLocale } from "./LocaleProvider";
import { useReadingQuota } from "@/lib/quota-client";

/** "Tonight's readings" stat card for the journal side rails. Renders
 *  nothing while loading and for users with no cap to show (signed out,
 *  owner bypass, Pro). */
export function ReadingQuotaCard() {
  const { t } = useLocale();
  const quota = useReadingQuota();

  if (quota.hidden || quota.used === null) return null;

  return (
    <section className="journal-stat-card">
      <p className="font-display italic">{t("sidebar.quota.title")}</p>
      <div>
        <strong>{quota.used}</strong>
        <span>/ {quota.limit}</span>
      </div>
      <p>{t("sidebar.quota.used")}</p>
      <em>
        {t("sidebar.quota.resets").replace("{n}", String(quota.resetsInHours))}
      </em>
    </section>
  );
}
