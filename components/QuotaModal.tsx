"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useLocale } from "./LocaleProvider";
import { track } from "@/lib/analytics";

type Surface = "reading" | "chat";

type Props = {
  open: boolean;
  surface: Surface;
  onClose: () => void;
};

// Daily-limit wall. Routes users to /pricing rather than punching them
// straight into Stripe — they hit this in a heated moment ("I want more")
// and deserve a beat to see what they're actually buying before card
// details get involved. The pricing page is where the checkout button
// actually lives.
export function QuotaModal({ open, surface, onClose }: Props) {
  const { t } = useLocale();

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
          onClick={onClose}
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
            <div className="flex items-center gap-4 flex-wrap">
              <Link
                href={`/pricing?from=quota_${surface}`}
                onClick={() => track("pro_upgrade_clicked", { surface })}
                className="btn-ink"
              >
                {t("pro.upgrade.cta")}
              </Link>
              <button
                type="button"
                onClick={onClose}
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
