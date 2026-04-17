"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLocale } from "./LocaleProvider";
import { track } from "@/lib/analytics";

type Props = {
  readingId: string;
  open: boolean;
  onClose: () => void;
  /** Which page opened this sheet — used as an analytics property. */
  source: "reading_flow" | "detail_page";
};

// Bottom-sheet for sharing a reading as a 9:16 image.
// - Fetches /api/share/[id]/og once per open, caches the resulting blob
//   URL so reopening doesn't re-hit the server
// - Revokes the blob URL on unmount to avoid leaking memory
// - Native share path tries `navigator.share({ files })` first (iOS/Android
//   where supported), falls back to download
export function ShareSheet({ readingId, open, onClose, source }: Props) {
  const { t, locale } = useLocale();
  // Guard so share_opened fires once per open, not on every re-render
  const openedTrackedFor = useRef<string | null>(null);
  const [state, setState] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "ready"; url: string; blob: Blob }
    | { kind: "error" }
  >({ kind: "idle" });
  // Track the reading id whose image is in `state.url` so changes in id
  // force a re-fetch.
  const loadedForRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open) return;

    // Track share_opened once per (readingId, open) pair.
    const openKey = `${readingId}:${source}`;
    if (openedTrackedFor.current !== openKey) {
      openedTrackedFor.current = openKey;
      track("share_opened", { source, locale });
    }

    if (state.kind === "loading") return;
    if (state.kind === "ready" && loadedForRef.current === readingId) return;

    const ac = new AbortController();
    setState({ kind: "loading" });

    (async () => {
      try {
        const res = await fetch(`/api/share/${readingId}/og`, {
          signal: ac.signal,
        });
        if (!res.ok) {
          track("share_generate_failed", { locale, status: res.status });
          throw new Error("share image " + res.status);
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        loadedForRef.current = readingId;
        setState({ kind: "ready", url, blob });
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        setState({ kind: "error" });
      }
    })();

    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, readingId, source]);

  // Reset the "opened" marker when the sheet closes so reopening fires again.
  useEffect(() => {
    if (!open) openedTrackedFor.current = null;
  }, [open]);

  // Cleanup object URLs when this component unmounts for good.
  useEffect(() => {
    return () => {
      if (state.kind === "ready") URL.revokeObjectURL(state.url);
    };
    // Only run on unmount; we intentionally don't re-run if state changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  function handleDownload() {
    if (state.kind !== "ready") return;
    track("share_downloaded", { locale });
    const a = document.createElement("a");
    a.href = state.url;
    a.download = `noctua-reading-${readingId.slice(0, 8)}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function handleNativeShare() {
    if (state.kind !== "ready") return;
    const file = new File([state.blob], `noctua-reading.png`, {
      type: "image/png",
    });
    const payload: ShareData = {
      title: t("share.native.title"),
      text: t("share.native.text"),
      files: [file],
    };
    // Only some browsers accept files in share(). canShare() tells us.
    const canShareFiles =
      typeof navigator !== "undefined" &&
      "canShare" in navigator &&
      navigator.canShare({ files: [file] });
    try {
      if (canShareFiles) {
        track("share_native", { locale });
        await navigator.share(payload);
      } else if (typeof navigator !== "undefined" && "share" in navigator) {
        track("share_native", { locale });
        // Fallback: share without files (browser may pop up without the image)
        await navigator.share({
          title: payload.title,
          text: payload.text,
        });
      } else {
        // No Web Share at all → just download
        handleDownload();
      }
    } catch (err) {
      // AbortError = user dismissed the share sheet; not an actual failure
      if ((err as { name?: string })?.name === "AbortError") return;
      handleDownload();
    }
  }

  const hasWebShare =
    typeof navigator !== "undefined" && "share" in navigator;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            key="scrim"
            type="button"
            aria-hidden
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-[70]"
            style={{ background: "oklch(0% 0 0 / 0.7)", border: "none" }}
          />

          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-1/2 -translate-x-1/2 bottom-0 sm:bottom-8 z-[71] w-full sm:max-w-[460px] px-5 pb-[env(safe-area-inset-bottom,1rem)] pt-6 sm:rounded-[4px] sm:px-6 sm:pt-7 sm:pb-7 max-h-[95vh] overflow-y-auto"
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
              className="font-display italic text-[var(--color-paper)] leading-[1.1] mb-2"
              style={{ fontSize: "1.5rem" }}
            >
              {t("share.title")}
            </h2>
            <p
              className="text-[var(--color-paper-dim)] mb-5"
              style={{ fontSize: "0.92rem", lineHeight: 1.55 }}
            >
              {t("share.desc")}
            </p>

            {/* Preview */}
            <div
              className="relative rounded-[3px] overflow-hidden mb-5"
              style={{
                aspectRatio: "9/16",
                background: "var(--color-ink-1)",
                border: "1px solid var(--color-line)",
                maxHeight: "60vh",
              }}
            >
              {state.kind === "ready" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={state.url}
                  alt=""
                  className="w-full h-full object-contain"
                />
              ) : state.kind === "error" ? (
                <div className="absolute inset-0 flex items-center justify-center px-4 text-center">
                  <p className="font-label text-[11px] text-[var(--color-paper-faint)]">
                    {t("share.error")}
                  </p>
                </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <div className="flex gap-1.5" aria-hidden>
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="inline-block w-[5px] h-[5px] rounded-full bg-[var(--color-amber)]"
                        animate={{ opacity: [0.25, 1, 0.25] }}
                        transition={{
                          duration: 1.4,
                          repeat: Infinity,
                          delay: i * 0.2,
                        }}
                      />
                    ))}
                  </div>
                  <p className="font-display italic text-[var(--color-paper-dim)] text-sm">
                    {t("share.loading")}
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 flex-wrap">
              {hasWebShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  disabled={state.kind !== "ready"}
                  className="btn-ink disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {t("share.native")}
                </button>
              )}
              <button
                type="button"
                onClick={handleDownload}
                disabled={state.kind !== "ready"}
                className="btn-ghost disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {t("share.download")}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="ml-auto font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
              >
                {t("share.close")}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
