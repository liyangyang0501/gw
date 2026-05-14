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

// Bottom-sheet for sharing a reading.
// New flow (share-token based):
//   1. POST /api/reading/[id]/share → returns { token, url, og_url }.
//      Idempotent so repeat opens reuse the same token.
//   2. Fetch og_url (public, no auth) and show the preview blob.
//   3. Surface three actions: copy public link, native share, download.
// The public URL is the actual viral payload — unlike a downloaded PNG,
// it unfurls with the OG card on Twitter / Discord / Facebook / 微信.
export function ShareSheet({ readingId, open, onClose, source }: Props) {
  const { t, locale } = useLocale();
  const openedTrackedFor = useRef<string | null>(null);
  const [state, setState] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | {
        kind: "ready";
        url: string;
        blob: Blob;
        shareUrl: string;
      }
    | { kind: "error" }
  >({ kind: "idle" });
  const [copied, setCopied] = useState(false);
  // The reading id whose image/share-url is cached in state.
  const loadedForRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open) return;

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
        // Step 1: mint (or reuse) share token.
        const tokenRes = await fetch(`/api/reading/${readingId}/share`, {
          method: "POST",
          signal: ac.signal,
        });
        if (!tokenRes.ok) {
          track("share_generate_failed", {
            locale,
            status: tokenRes.status,
          });
          throw new Error("share token " + tokenRes.status);
        }
        const { token, url, og_url } = (await tokenRes.json()) as {
          token: string;
          url: string;
          og_url: string;
        };

        // Step 2: fetch the OG png using the public token URL.
        const imgRes = await fetch(og_url, { signal: ac.signal });
        if (!imgRes.ok) {
          track("share_generate_failed", { locale, status: imgRes.status });
          throw new Error("share image " + imgRes.status);
        }
        const blob = await imgRes.blob();
        const objectUrl = URL.createObjectURL(blob);
        loadedForRef.current = readingId;
        setState({ kind: "ready", url: objectUrl, blob, shareUrl: url });
        // token is captured in shareUrl; var kept for potential future use.
        void token;
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        setState({ kind: "error" });
      }
    })();

    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, readingId, source]);

  useEffect(() => {
    if (!open) {
      openedTrackedFor.current = null;
      setCopied(false);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (state.kind === "ready") URL.revokeObjectURL(state.url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function handleCopyLink() {
    if (state.kind !== "ready") return;
    try {
      await navigator.clipboard.writeText(state.shareUrl);
      track("share_link_copied", { locale });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API blocked (rare). No-op; user can long-press the URL.
    }
  }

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
    // We send both the file and the public URL so apps that accept the
    // URL (Twitter / Telegram) can unfurl, while apps that prefer media
    // (Instagram / WhatsApp) attach the image directly.
    const payload: ShareData = {
      title: t("share.native.title"),
      text: t("share.native.text"),
      url: state.shareUrl,
      files: [file],
    };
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
        await navigator.share({
          title: payload.title,
          text: payload.text,
          url: payload.url,
        });
      } else {
        handleDownload();
      }
    } catch (err) {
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
              className="relative rounded-[3px] overflow-hidden mb-4"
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

            {/* Public share URL — the link itself + copy button. Shown
                only once we've minted a token. */}
            {state.kind === "ready" && (
              <div
                className="rounded-[3px] mb-4 flex items-center gap-2 px-3 py-2"
                style={{
                  background: "oklch(15% 0.012 50)",
                  border: "1px solid var(--color-line)",
                }}
              >
                <span
                  className="flex-1 truncate font-label text-[11px] text-[var(--color-paper-dim)]"
                  title={state.shareUrl}
                >
                  {state.shareUrl.replace(/^https?:\/\//, "")}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyLink()}
                  className="font-label text-[10px] uppercase tracking-[0.18em] text-[var(--color-amber)] hover:text-[var(--color-amber-deep)] transition-colors shrink-0"
                >
                  {copied ? t("share.copied") : t("share.copy_link")}
                </button>
              </div>
            )}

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
