"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { useAuth } from "@/components/AuthProvider";
import { useLocale } from "@/components/LocaleProvider";
import { track } from "@/lib/analytics";

export default function SignInPage() {
  const { t } = useLocale();
  const { signInWithEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fire once per landing on this page
  useEffect(() => {
    track("signin_started", {});
  }, []);

  const canSubmit =
    email.trim().length > 3 && email.includes("@") && !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    const { error: err } = await signInWithEmail(email);
    setSubmitting(false);
    if (err) {
      setError(err);
      return;
    }
    track("signin_sent", {});
    setSent(true);
  }

  return (
    <>
      <header className="w-full px-5 pt-5 pb-3 flex items-center justify-between">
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

      <main className="flex-1 px-5 pb-20 mx-auto w-full max-w-[480px] pt-16 sm:pt-24">
        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5 }}
            >
              <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-5">
                ✦
              </p>
              <h1
                className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-5"
                style={{ fontSize: "clamp(1.9rem, 7vw, 2.6rem)" }}
              >
                {t("auth.signin.sent.title")}
              </h1>
              <p
                className="text-[var(--color-paper-dim)]"
                style={{ fontSize: "1.05rem", lineHeight: 1.65 }}
              >
                {t("auth.signin.sent.desc").replace("{email}", email)}
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5 }}
            >
              <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-5">
                ✦
              </p>
              <h1
                className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-5"
                style={{ fontSize: "clamp(1.9rem, 7vw, 2.6rem)" }}
              >
                {t("auth.signin.title")}
              </h1>
              <p
                className="text-[var(--color-paper-dim)] mb-8 max-w-[40ch]"
                style={{ fontSize: "1rem", lineHeight: 1.65 }}
              >
                {t("auth.signin.desc")}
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

              {error && (
                <p
                  className="mt-3 font-label text-[10px]"
                  style={{ color: "var(--color-wine)" }}
                >
                  {t("auth.signin.error")}
                </p>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="btn-ink disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {t("auth.signin.cta")}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
