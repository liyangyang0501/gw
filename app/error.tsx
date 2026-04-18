"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Wordmark } from "@/components/Wordmark";

// Global error boundary. Client component required by Next.js contract.
// Keeps copy bilingual inline because we can't rely on the locale
// provider tree being intact when an error bubbles up here.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface errors to whatever observability we have — PostHog's default
    // console bridge will pick these up if it's initialized. Never throw
    // from here.
    console.error("[noctua] runtime error:", error);
  }, [error]);

  return (
    <>
      <header className="w-full px-5 pt-5 pb-3">
        <Wordmark />
      </header>
      <main className="flex-1 px-5 pb-20 mx-auto w-full max-w-[560px] pt-20 sm:pt-28">
        <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-5">
          ✦
        </p>
        <h1
          className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-6"
          style={{ fontSize: "clamp(2rem, 7vw, 2.8rem)" }}
        >
          Something tripped.
        </h1>
        <p
          className="text-[var(--color-paper-dim)] max-w-[40ch] mb-3"
          style={{ fontSize: "1.05rem", lineHeight: 1.65 }}
        >
          Luna&apos;s fine. The page hit a snag on the way in. Try again —
          if it keeps happening, step away for a bit and come back.
        </p>
        <p
          className="text-[var(--color-paper-dim)] max-w-[40ch] mb-10"
          style={{
            fontSize: "0.95rem",
            lineHeight: 1.6,
            opacity: 0.75,
          }}
        >
          （页面加载时绊了一下，露娜没事。点一下再试。如果反复，先放一会儿。）
        </p>
        <div className="flex items-center gap-4 flex-wrap">
          <button type="button" onClick={reset} className="btn-ink">
            Try again
          </button>
          <Link
            href="/"
            className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
          >
            ← home
          </Link>
        </div>
        {error.digest && (
          <p
            className="mt-10 font-label text-[10px]"
            style={{ color: "var(--color-paper-faint)", opacity: 0.6 }}
          >
            ref: {error.digest}
          </p>
        )}
      </main>
    </>
  );
}
