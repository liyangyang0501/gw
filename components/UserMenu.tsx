"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import { useLocale } from "./LocaleProvider";

// Header user widget.
// - Anonymous: shows a small "sign in" link.
// - Signed in (email linked): shows a dropdown with email, history, sign out.
// - Loading: renders nothing (avoid flicker).
export function UserMenu() {
  const { t } = useLocale();
  const { user, isAnonymous, loading, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  // Close menu on Escape
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (loading) {
    // Initial bootstrap: render a sized-but-empty slot so the header
    // doesn't jump as the auth provider resolves who's logged in.
    return <span className="inline-block w-6 h-6" aria-hidden />;
  }

  // No user (just signed out, no anon yet) OR anonymous: same affordance
  // — a sign-in link. The old code shortcircuited on `!user` and rendered
  // the empty placeholder, which left users staring at a blank header
  // until they refreshed.
  if (!user || isAnonymous) {
    return (
      <Link
        href="/auth/signin"
        className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors"
      >
        {t("header.signin")}
      </Link>
    );
  }

  const label = (user.email ?? "·")[0].toUpperCase();

  return (
    <>
      <div className="relative z-[60]">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((o) => !o);
          }}
          className="w-7 h-7 rounded-full border border-[var(--color-line)] hover:border-[var(--color-amber-deep)] transition-colors flex items-center justify-center cursor-pointer"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "11px",
            color: "var(--color-paper)",
            fontStyle: "italic",
          }}
          title={user.email ?? undefined}
        >
          {label}
        </button>

        {open && (
          <ul
            role="menu"
            className="absolute right-0 top-[calc(100%+6px)] min-w-[12rem] m-0 p-1 list-none rounded-[3px] border border-[var(--color-line)] shadow-[0_18px_40px_-18px_oklch(0%_0_0/0.7)] z-[60] locale-menu-anim"
            style={{ background: "oklch(18% 0.015 50)" }}
          >
            {user.email && (
              <li
                className="px-3 py-2 border-b border-[var(--color-line)] mb-1"
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "12px",
                  color: "var(--color-paper-dim)",
                  wordBreak: "break-all",
                }}
              >
                {user.email}
              </li>
            )}
            <li>
              <Link
                href="/readings"
                onClick={() => setOpen(false)}
                className="block w-full px-3 py-2 rounded-[2px] text-[13px] transition-colors hover:bg-[oklch(26%_0.022_54/0.6)]"
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--color-paper-dim)",
                }}
              >
                {t("header.readings")}
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  signOut();
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-[2px] text-[13px] transition-colors hover:bg-[oklch(26%_0.022_54/0.6)] cursor-pointer"
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--color-paper-dim)",
                }}
              >
                {t("header.signout")}
              </button>
            </li>
          </ul>
        )}
      </div>

      {/* Outside-click backdrop */}
      {open && (
        <button
          type="button"
          aria-hidden
          tabIndex={-1}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[55] cursor-default"
          style={{ background: "transparent", border: "none" }}
        />
      )}
    </>
  );
}
