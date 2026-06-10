"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "./Wordmark";
import { useLocale } from "./LocaleProvider";
import { useReadingQuota } from "@/lib/quota-client";
import type { TKey } from "@/lib/i18n";

const ITEMS: { href: string; labelKey: TKey; icon: string }[] = [
  { href: "/", labelKey: "sidebar.nav.home", icon: "⌂" },
  { href: "/reading/new", labelKey: "sidebar.nav.table", icon: "▣" },
  { href: "/chat", labelKey: "sidebar.nav.chat", icon: "◉" },
  { href: "/readings", labelKey: "sidebar.nav.journal", icon: "▤" },
  { href: "/readers", labelKey: "sidebar.nav.readers", icon: "♙" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { t } = useLocale();
  const quota = useReadingQuota();

  return (
    <>
      <aside className="app-sidebar" aria-label="Primary navigation">
        <div className="app-sidebar__brand">
          <Wordmark />
        </div>

        <nav className="app-sidebar__nav">
          {ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "app-sidebar__item is-active" : "app-sidebar__item"}
              >
                <span aria-hidden>{item.icon}</span>
                <span>{t(item.labelKey)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="app-sidebar__bottom">
          <Link href="/pricing" className="app-sidebar__item">
            <span aria-hidden>✦</span>
            <span>{t("sidebar.nav.pricing")}</span>
          </Link>
          {!quota.hidden && quota.used !== null && (
            <div className="app-sidebar__quota">
              <p>{t("sidebar.quota.title")}</p>
              <strong>
                {quota.used} / {quota.limit}
              </strong>
              <span>{t("sidebar.quota.used")}</span>
              <em>
                {t("sidebar.quota.resets").replace(
                  "{n}",
                  String(quota.resetsInHours),
                )}
              </em>
            </div>
          )}
          <p className="app-sidebar__motto">{t("sidebar.motto")}</p>
        </div>
      </aside>
      <Link href="/reading/new" className="app-new-reading">
        + {t("sidebar.new_reading")}
      </Link>
    </>
  );
}
