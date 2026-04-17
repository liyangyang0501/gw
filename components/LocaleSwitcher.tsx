"use client";

import { useEffect, useState } from "react";
import { useLocale, LOCALES } from "./LocaleProvider";
import type { Locale } from "@/lib/i18n";
import { track } from "@/lib/analytics";

const NAMES: Record<Locale, { short: string; long: string }> = {
  en: { short: "EN", long: "English" },
  zh: { short: "中", long: "中文" },
};

export function LocaleSwitcher() {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="relative z-[60]">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((o) => !o);
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[var(--color-line)] rounded-[2px] text-[11px] tracking-[0.08em] text-[var(--color-paper-dim)] hover:border-[var(--color-amber-deep)] hover:text-[var(--color-paper)] transition-colors cursor-pointer"
          style={{ fontFamily: "var(--font-label)" }}
        >
          <span>{NAMES[locale].short}</span>
          <svg
            width="8"
            height="6"
            viewBox="0 0 8 6"
            fill="none"
            aria-hidden
            style={{
              transform: open ? "rotate(180deg)" : "none",
              transition: "transform 160ms ease",
            }}
          >
            <path
              d="M1 1L4 4.5L7 1"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {open && (
          <ul
            role="listbox"
            aria-label="language"
            className="absolute right-0 top-[calc(100%+6px)] min-w-[9rem] m-0 p-1 list-none rounded-[3px] border border-[var(--color-line)] shadow-[0_18px_40px_-18px_oklch(0%_0_0/0.7)] z-[60] locale-menu-anim"
            style={{ background: "oklch(18% 0.015 50)" }}
          >
            {LOCALES.map((l) => {
              const active = l === locale;
              return (
                <li key={l}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (l !== locale) {
                        track("language_switched", { from: locale, to: l });
                      }
                      setLocale(l);
                      setOpen(false);
                    }}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-[2px] text-left transition-colors hover:bg-[oklch(26%_0.022_54/0.6)] cursor-pointer"
                  >
                    <span
                      className="text-[13px]"
                      style={{
                        // System fallback covers both Latin and CJK reliably
                        fontFamily:
                          "system-ui, -apple-system, 'Helvetica Neue', Arial, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
                        color: active
                          ? "var(--color-paper)"
                          : "var(--color-paper-dim)",
                      }}
                    >
                      {NAMES[l].long}
                    </span>
                    <span
                      aria-hidden
                      className="text-[12px] leading-none"
                      style={{
                        color: "var(--color-amber)",
                        opacity: active ? 1 : 0,
                        minWidth: "0.75rem",
                      }}
                    >
                      ✓
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Transparent backdrop — catches outside clicks reliably */}
      {open && (
        <button
          type="button"
          aria-hidden
          tabIndex={-1}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[55] cursor-default"
          style={{ background: "transparent", border: "none" }}
        />
      )}
    </>
  );
}
