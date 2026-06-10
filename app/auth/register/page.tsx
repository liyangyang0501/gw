"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { useAuth } from "@/components/AuthProvider";
import { useLocale } from "@/components/LocaleProvider";

const PASSWORD_MIN = 8;

function mapSignUpError(raw: string | null): "" | "taken" | "weak" | "generic" {
  if (!raw) return "";
  const msg = raw.toLowerCase();
  if (
    msg.includes("already") ||
    msg.includes("registered") ||
    msg.includes("exists") ||
    msg.includes("taken")
  ) {
    return "taken";
  }
  if (msg.includes("password") && (msg.includes("short") || msg.includes("weak"))) {
    return "weak";
  }
  return "generic";
}

export default function RegisterPage() {
  const { t } = useLocale();
  const { signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorKey, setErrorKey] = useState<"" | "taken" | "weak" | "generic">("");

  const canSubmit =
    email.trim().length > 3 &&
    email.includes("@") &&
    password.length >= PASSWORD_MIN &&
    !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setErrorKey("");
    const { error, needsVerification } = await signUp(email, password);
    setSubmitting(false);
    if (error) {
      setErrorKey(mapSignUpError(error));
      return;
    }
    if (needsVerification) {
      setSent(true);
      return;
    }
    // Rare path: Supabase returned a session without verification — land
    // them on home.
    window.location.href = "/";
  }

  const errorText =
    errorKey === "taken"
      ? t("auth.register.error.taken")
      : errorKey === "weak"
        ? t("auth.register.error.weak")
        : errorKey === "generic"
          ? t("auth.register.error.generic")
          : "";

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
                {t("auth.register.sent.title")}
              </h1>
              <p
                className="text-[var(--color-paper-dim)]"
                style={{ fontSize: "1.05rem", lineHeight: 1.65 }}
              >
                {t("auth.register.sent.desc").replace("{email}", email)}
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
              className="auth-panel"
            >
              <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-5">
                ✦
              </p>
              <h1
                className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-5"
                style={{ fontSize: "clamp(1.9rem, 7vw, 2.6rem)" }}
              >
                {t("auth.register.title")}
              </h1>
              <p
                className="text-[var(--color-paper-dim)] mb-8 max-w-[40ch]"
                style={{ fontSize: "1rem", lineHeight: 1.65 }}
              >
                {t("auth.register.desc")}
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

              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("auth.signin.password_placeholder")}
                minLength={PASSWORD_MIN}
                className="journal-input mt-3"
                style={{ padding: "1rem 1.25rem", fontSize: "1rem" }}
              />
              <p className="mt-2 font-label text-[10px] text-[var(--color-paper-faint)]">
                {t("auth.register.password_hint")}
              </p>

              {errorText && (
                <p
                  className="mt-3 font-label text-[10px]"
                  style={{ color: "var(--color-wine)" }}
                >
                  {errorText}
                </p>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="btn-ink disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {submitting
                    ? t("auth.register.submitting")
                    : t("auth.register.cta")}
                </button>
              </div>

              <div className="mt-10 pt-6 border-t border-[var(--color-line)]">
                <Link
                  href="/auth/signin"
                  className="font-label text-[11px] text-[var(--color-paper-dim)] hover:text-[var(--color-amber)] transition-colors tracking-[0.05em]"
                >
                  {t("auth.register.switch_to_signin")}
                </Link>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
