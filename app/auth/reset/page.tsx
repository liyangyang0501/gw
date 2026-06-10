"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { useAuth } from "@/components/AuthProvider";
import { useLocale } from "@/components/LocaleProvider";

// Lands here after the user clicks a password-reset link in their email.
// Supabase has already established a recovery session from the link's
// token — we just collect a new password and call updateUser.
const PASSWORD_MIN = 8;

export default function ResetPage() {
  const { t } = useLocale();
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(false);

  const canSubmit = password.length >= PASSWORD_MIN && !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(false);
    const { error: err } = await updatePassword(password);
    setSubmitting(false);
    if (err) {
      setError(true);
      return;
    }
    setDone(true);
  }

  return (
    <>
      <header className="app-shell-header w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-4">
          <LocaleSwitcher />
        </div>
      </header>

      <main className="auth-workspace flex-1 px-5 pb-20 mx-auto w-full pt-16 sm:pt-24">
        <AnimatePresence mode="wait">
          {done ? (
            <motion.div
              key="done"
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
                {t("auth.reset.done.title")}
              </h1>
              <p
                className="text-[var(--color-paper-dim)] mb-8"
                style={{ fontSize: "1.05rem", lineHeight: 1.65 }}
              >
                {t("auth.reset.done.desc")}
              </p>
              <Link href="/" className="btn-ink">
                {t("auth.reset.done.cta")}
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
                {t("auth.reset.title")}
              </h1>
              <p
                className="text-[var(--color-paper-dim)] mb-8 max-w-[40ch]"
                style={{ fontSize: "1rem", lineHeight: 1.65 }}
              >
                {t("auth.reset.desc")}
              </p>

              <input
                type="password"
                autoComplete="new-password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("auth.signin.password_placeholder")}
                minLength={PASSWORD_MIN}
                className="journal-input"
                style={{ padding: "1rem 1.25rem", fontSize: "1rem" }}
              />
              <p className="mt-2 font-label text-[10px] text-[var(--color-paper-faint)]">
                {t("auth.register.password_hint")}
              </p>

              {error && (
                <p
                  className="mt-3 font-label text-[10px]"
                  style={{ color: "var(--color-wine)" }}
                >
                  {t("auth.reset.error")}
                </p>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="btn-ink disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {submitting
                    ? t("auth.reset.submitting")
                    : t("auth.reset.cta")}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
