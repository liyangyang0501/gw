"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { useAuth } from "@/components/AuthProvider";
import { useLocale } from "@/components/LocaleProvider";

// Sends a password-reset email. We intentionally show the "if an account
// exists for this email, we sent a link" state regardless of whether the
// email is in our DB — prevents account-enumeration via this form.
export default function ForgotPage() {
  const { t } = useLocale();
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const canSubmit =
    email.trim().length > 3 && email.includes("@") && !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    await sendPasswordReset(email);
    setSubmitting(false);
    // Show success regardless of error — avoid leaking whether an email
    // is registered.
    setSent(true);
  }

  return (
    <>
      <header className="app-shell-header w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-4">
          <LocaleSwitcher />
          <Link
            href="/"
            className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
          >
            {t("auth.signin.back")}
          </Link>
        </div>
      </header>

      <main className="auth-workspace flex-1 px-5 pb-20 mx-auto w-full pt-16 sm:pt-24">
        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5 }}
              className="auth-panel"
            >
              <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-5">
                ✦
              </p>
              <h1
                className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-5"
                style={{ fontSize: "clamp(1.9rem, 7vw, 2.6rem)" }}
              >
                {t("auth.forgot.sent.title")}
              </h1>
              <p
                className="text-[var(--color-paper-dim)] mb-8"
                style={{ fontSize: "1.05rem", lineHeight: 1.65 }}
              >
                {t("auth.forgot.sent.desc").replace("{email}", email)}
              </p>
              <Link
                href="/auth/signin"
                className="font-label text-[11px] text-[var(--color-paper-dim)] hover:text-[var(--color-amber)] transition-colors"
              >
                {t("auth.forgot.back_to_signin")}
              </Link>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5 }}
              className="auth-panel"
            >
              <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-5">
                ✦
              </p>
              <h1
                className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-5"
                style={{ fontSize: "clamp(1.9rem, 7vw, 2.6rem)" }}
              >
                {t("auth.forgot.title")}
              </h1>
              <p
                className="text-[var(--color-paper-dim)] mb-8 max-w-[40ch]"
                style={{ fontSize: "1rem", lineHeight: 1.65 }}
              >
                {t("auth.forgot.desc")}
              </p>

              <input
                type="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("auth.signin.email_placeholder")}
                className="journal-input"
                style={{ padding: "1rem 1.25rem", fontSize: "1rem" }}
              />

              <div className="mt-6 flex items-center gap-5">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="btn-ink disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {t("auth.forgot.cta")}
                </button>
                <Link
                  href="/auth/signin"
                  className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
                >
                  {t("auth.forgot.back_to_signin")}
                </Link>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
