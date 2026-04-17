"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLocale } from "./LocaleProvider";
import {
  isStandalone,
  isIOS,
  isInstallDismissed,
  markInstallDismissed,
  markInstalled,
  type BeforeInstallPromptEvent,
} from "@/lib/pwa";
import { track } from "@/lib/analytics";

function detectPlatform(): "ios" | "android" | "other" {
  if (typeof navigator === "undefined") return "other";
  if (isIOS()) return "ios";
  if (/android/i.test(navigator.userAgent)) return "android";
  return "other";
}

// Bottom-sheet-style install prompt. Renders nothing unless:
// - the app isn't already installed (standalone), AND
// - the user hasn't dismissed the prompt before, AND
// - the parent has told us to show it (by flipping `triggered`).
//
// On Android/Chrome: uses the captured `beforeinstallprompt` event to
//   show the native install dialog.
// On iOS: there's no API, so we show manual step-by-step instructions
//   with the Share / Add icons inline.
export function InstallPrompt({ triggered }: { triggered: boolean }) {
  const { t } = useLocale();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [eligible, setEligible] = useState(false);
  const shownTrackedRef = useRef(false);

  useEffect(() => {
    if (isStandalone()) return;
    if (isInstallDismissed()) return;

    const ios = isIOS();
    if (ios) {
      // iOS has no install event — mark eligible so we can show
      // instructions when the parent triggers us.
      setEligible(true);
    }

    function onBip(e: Event) {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setEligible(true);
    }
    function onInstalled() {
      markInstalled();
      setEligible(false);
      setDeferredPrompt(null);
    }

    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const open = triggered && eligible;

  // Fire once per session when the sheet actually becomes visible.
  useEffect(() => {
    if (!open || shownTrackedRef.current) return;
    shownTrackedRef.current = true;
    track("install_prompt_shown", { platform: detectPlatform() });
  }, [open]);

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    const platform = detectPlatform();
    if (outcome === "accepted") {
      markInstalled();
      track("install_accepted", { platform });
    } else {
      markInstallDismissed();
      track("install_dismissed", { platform });
    }
    setDeferredPrompt(null);
    setEligible(false);
  }

  function handleDismiss() {
    markInstallDismissed();
    track("install_dismissed", { platform: detectPlatform() });
    setEligible(false);
  }

  const ios = typeof window !== "undefined" && isIOS();

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Scrim */}
          <motion.button
            key="scrim"
            type="button"
            aria-hidden
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleDismiss}
            className="fixed inset-0 z-[70]"
            style={{ background: "oklch(0% 0 0 / 0.55)", border: "none" }}
          />

          {/* Sheet */}
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-1/2 -translate-x-1/2 bottom-0 sm:bottom-8 z-[71] w-full sm:max-w-[440px] px-5 pb-[env(safe-area-inset-bottom,1rem)] pt-6 sm:rounded-[4px] sm:px-6 sm:pt-7 sm:pb-7"
            style={{
              background: "oklch(19% 0.018 52)",
              borderTop: "1px solid var(--color-line)",
              boxShadow: "0 -30px 60px -30px oklch(0% 0 0 / 0.8)",
            }}
          >
            <p className="font-label text-[10px] text-[var(--color-amber)] mb-3">
              ✦
            </p>
            <h2
              className="font-display italic text-[var(--color-paper)] leading-[1.1] mb-3"
              style={{ fontSize: "1.5rem" }}
            >
              {t("install.title")}
            </h2>
            <p
              className="text-[var(--color-paper-dim)] mb-6"
              style={{ fontSize: "0.95rem", lineHeight: 1.55 }}
            >
              {t("install.desc")}
            </p>

            {ios ? (
              <IOSSteps />
            ) : (
              <button
                type="button"
                onClick={handleInstall}
                disabled={!deferredPrompt}
                className="btn-ink w-full sm:w-auto disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {t("install.android.cta")}
              </button>
            )}

            <button
              type="button"
              onClick={handleDismiss}
              className="mt-5 font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
            >
              {t("install.dismiss")}
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function IOSSteps() {
  const { t } = useLocale();
  return (
    <ol className="space-y-3 list-none p-0 m-0">
      <Step n={1}>
        <span className="inline-flex items-center gap-2">
          {t("install.ios.step1")}
          {/* Share icon (iOS) */}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: "var(--color-amber)" }}
            aria-hidden
          >
            <path d="M12 16V4" />
            <path d="M8 8l4-4 4 4" />
            <path d="M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5" />
          </svg>
        </span>
      </Step>
      <Step n={2}>
        <span className="inline-flex items-center gap-2">
          {t("install.ios.step2")}
          {/* Add/Plus in square */}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: "var(--color-amber)" }}
            aria-hidden
          >
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path d="M12 8v8" />
            <path d="M8 12h8" />
          </svg>
        </span>
      </Step>
      <Step n={3}>{t("install.ios.step3")}</Step>
    </ol>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3 items-start">
      <span
        className="flex-shrink-0 w-5 h-5 rounded-full border border-[var(--color-line)] flex items-center justify-center font-label"
        style={{
          fontSize: "9px",
          color: "var(--color-paper-faint)",
        }}
      >
        {n}
      </span>
      <span
        className="text-[var(--color-paper)]"
        style={{ fontSize: "0.95rem", lineHeight: 1.5 }}
      >
        {children}
      </span>
    </li>
  );
}
