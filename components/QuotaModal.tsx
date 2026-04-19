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

// Shown when a user hits a daily quota (3 readings or 30 chat turns).
// Two-stage: the wall message first, then a waitlist email capture if
// they click "unlock". This is lead-gen for whenever we actually ship
// paid — and click-through measures willingness to pay without us
// building any of it yet.
export function QuotaModal({ open, surface, onClose }: Props) {
  const { t } = useLocale();
  const [stage, setStage] = useState<"wall" | "waitlist" | "done">("wall");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setStage("wall");
    setEmail("");
    setSubmitting(false);
    setError(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function submitEmail() {
    const trimmed = email.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/waitlist/pro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, surface }),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("waitlist_pro_submitted", { surface });
      setStage("done");
    } catch {
      setError(t("waitlist.error"));
    } finally {
      setSubmitting(false);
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
            {stage === "wall" && (
              <div>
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
                  {t("quota.exhausted.body")}
                </p>
                <div className="flex items-center gap-4 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      track("waitlist_pro_opened", { surface });
                      setStage("waitlist");
                    }}
                    className="btn-ink"
                  >
                    {t("quota.exhausted.unlock")}
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
                  >
                    {t("quota.exhausted.later")}
                  </button>
                </div>
              </div>
            )}

            {stage === "waitlist" && (
              <div>
                <h2
                  className="font-display italic text-[var(--color-paper)] mb-3"
                  style={{ fontSize: "clamp(1.3rem, 5vw, 1.7rem)" }}
                >
                  {t("waitlist.title")}
                </h2>
                <p
                  className="text-[var(--color-paper-dim)] mb-6"
                  style={{ fontSize: "1rem", lineHeight: 1.65 }}
                >
                  {t("waitlist.desc")}
                </p>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void submitEmail();
                    }
                  }}
                  placeholder={t("waitlist.email.placeholder")}
                  disabled={submitting}
                  className="journal-input"
                />
                {error && (
                  <p className="font-label text-[10px] text-[var(--color-wine)] mt-2">
                    {error}
                  </p>
                )}
                <div className="mt-5 flex items-center gap-4 flex-wrap">
                  <button
                    type="button"
                    onClick={() => void submitEmail()}
                    disabled={!email.trim() || submitting}
                    className="btn-ink disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {submitting ? t("waitlist.submitting") : t("waitlist.submit")}
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors ml-auto"
                  >
                    {t("quota.exhausted.later")}
                  </button>
                </div>
              </div>
            )}

            {stage === "done" && (
              <div>
                <p
                  className="text-[var(--color-paper)] mb-6"
                  style={{ fontSize: "1.05rem", lineHeight: 1.6 }}
                >
                  {t("waitlist.submitted")}
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="btn-ghost"
                >
                  {t("quota.exhausted.later")}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
