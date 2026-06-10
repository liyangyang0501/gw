"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { useAuth } from "@/components/AuthProvider";
import { useLocale } from "@/components/LocaleProvider";
import { track } from "@/lib/analytics";

// Traditional password sign-in. Email + password, with forgot-password
// escape hatch and a link across to /auth/register for new users.
// Supabase error shapes are loose across versions; we map the common
// strings here to friendly, user-facing messages.
type SignInErrorKey = "" | "invalid" | "unverified" | "generic";

function mapSignInError(raw: string | null): SignInErrorKey {
  if (!raw) return "";
  const msg = raw.toLowerCase();
  if (
    msg.includes("invalid login") ||
    msg.includes("invalid credentials") ||
    msg.includes("invalid email or password")
  ) {
    return "invalid";
  }
  if (
    msg.includes("email not confirmed") ||
    msg.includes("not confirmed") ||
    msg.includes("unverified")
  ) {
    return "unverified";
  }
  return "generic";
}

export default function SignInPage() {
  const { t } = useLocale();
  const { signInWithPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState<"" | "invalid" | "unverified" | "generic">("");

  useEffect(() => {
    track("signin_started", {});
  }, []);

  const canSubmit =
    email.trim().length > 3 &&
    email.includes("@") &&
    password.length > 0 &&
    !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setErrorKey("");
    const { error } = await signInWithPassword(email, password);
    setSubmitting(false);
    if (error) {
      setErrorKey(mapSignInError(error));
      return;
    }
    track("signin_sent", {});
    // On success, the AuthProvider listener fires and UI reacts.
    // We redirect to home to pick up the authenticated session.
    window.location.href = "/";
  }

  const errorText =
    errorKey === "invalid"
      ? t("auth.signin.error.invalid")
      : errorKey === "unverified"
        ? t("auth.signin.error.unverified")
        : errorKey === "generic"
          ? t("auth.signin.error.generic")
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
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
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

          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("auth.signin.password_placeholder")}
            className="journal-input mt-3"
            style={{ padding: "1rem 1.25rem", fontSize: "1rem" }}
          />

          {errorText && (
            <p
              className="mt-3 font-label text-[10px]"
              style={{ color: "var(--color-wine)" }}
            >
              {errorText}
            </p>
          )}

          <div className="mt-6 flex items-center gap-5 flex-wrap">
            <button
              type="submit"
              disabled={!canSubmit}
              className="btn-ink disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? t("auth.signin.submitting") : t("auth.signin.cta")}
            </button>
            <Link
              href="/auth/forgot"
              className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
            >
              {t("auth.signin.forgot")}
            </Link>
          </div>

          <div className="mt-10 pt-6 border-t border-[var(--color-line)]">
            <Link
              href="/auth/register"
              className="font-label text-[11px] text-[var(--color-paper-dim)] hover:text-[var(--color-amber)] transition-colors tracking-[0.05em]"
            >
              {t("auth.signin.switch_to_register")}
            </Link>
          </div>
        </motion.form>
      </main>
    </>
  );
}
