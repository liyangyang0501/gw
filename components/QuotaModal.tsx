"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLocale } from "./LocaleProvider";
import { track } from "@/lib/analytics";

type Surface = "reading" | "chat";

type Props = {
  open: boolean;
  surface: Surface;
  onClose: () => void;
};

export function QuotaModal({ open, surface, onClose }: Props) {
  const { t } = useLocale();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClose() {
    setLoading(false);
    setError(null);
    onClose();
  }

  async function handleUpgrade() {
    setLoading(true);
    setError(null);
    track("pro_upgrade_clicked", { surface });
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      if (!res.ok) throw new Error(String(res.status));
      const { url } = await res.json() as { url: string };
      window.location.href = url;
    } catch {
      setError(t("pro.upgrade.error"));
      setLoading(false);
    }
  }

  const title =
    surface === "reading"
      ? t("quota.exhausted.reading.title")
      : t("quota.exhausted.chat.title");

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]"
          onClick={handleClose}
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[420px] bg-[var(--color-bg)] border border-[var(--color-line)] rounded-[4px] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              className="font-display italic text-[var(--color-paper)] mb-3"
              style={{ fontSize: "clamp(1.3rem, 5vw, 1.7rem)" }}
            >
              {title}
            </h2>
            <p
              className="text-[var(--color-paper-dim)] mb-8"
              style={{ fontSize: "1rem", lineHeight: 1.65 }}
            >
              {t("pro.upgrade.body")}
            </p>
            {error && (
              <p className="font-label text-[10px] text-[var(--color-wine)] mb-4">
                {error}
              </p>
            )}
            <div className="flex items-center gap-4 flex-wrap">
              <button
                type="button"
                onClick={() => void handleUpgrade()}
                disabled={loading}
                className="btn-ink disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? t("pro.upgrade.loading") : t("pro.upgrade.cta")}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
              >
                {t("quota.exhausted.later")}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
