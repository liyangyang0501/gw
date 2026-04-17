"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DICTS,
  LOCALES,
  LOCALE_LABELS,
  type Locale,
  type TKey,
  translate,
} from "@/lib/i18n";

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: TKey) => string;
};

const LocaleContext = createContext<Ctx | null>(null);

const STORAGE_KEY = "noctua.locale";

function detectInitialLocale(): Locale {
  if (typeof window === "undefined") return "en";
  const saved = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
  if (saved && LOCALES.includes(saved)) return saved;
  const nav = window.navigator.language.toLowerCase();
  if (nav.startsWith("zh")) return "zh";
  return "en";
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  // Start with "en" on both server and first client render to avoid hydration
  // mismatch; swap to the real locale in an effect.
  const [locale, setLocaleState] = useState<Locale>("en");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const initial = detectInitialLocale();
    setLocaleState(initial);
    setHydrated(true);
  }, []);

  // Keep <html lang="..."> in sync so CSS token remaps fire.
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = locale;
  }, [locale, hydrated]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const t = useCallback(
    (key: TKey) => translate(locale, key),
    [locale],
  );

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): Ctx {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside <LocaleProvider>");
  return ctx;
}

// Re-export for convenience
export { LOCALES, LOCALE_LABELS, DICTS };
export type { Locale, TKey };
