"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { useAuth } from "./AuthProvider";

// Initializes PostHog once on the client, wires it into our Supabase-backed
// auth state (identifies users as soon as they have a uid — anonymous or
// otherwise — and aliases the anon id to the email when they upgrade via
// magic link), and fires pageview events on App Router navigations.
//
// Env: NEXT_PUBLIC_POSTHOG_KEY (required), NEXT_PUBLIC_POSTHOG_HOST
// (optional, defaults to https://us.i.posthog.com). If the key is missing
// — e.g. local dev without the var set — this provider is a no-op; track()
// calls elsewhere also turn into no-ops.

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

/**
 * Side-effect-only component. Renders nothing, but initializes PostHog,
 * identifies the current Supabase user, and emits $pageview on navigation.
 * Mount as a sibling to the app tree (not wrapping it) so that Suspense
 * boundaries around useSearchParams don't suspend the rest of the UI on
 * the server and cause hydration mismatches.
 */
export function PostHogTelemetry() {
  const { user, isAnonymous, loading } = useAuth();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Track whether we've already identified this user so we don't spam
  // identify() on every session refresh or hot reload.
  const identifiedFor = useRef<string | null>(null);
  // The anon id at the moment we first see a non-anonymous session —
  // used to call alias() so the two get stitched into one funnel.
  const lastAnonId = useRef<string | null>(null);

  // ── Init once ──
  useEffect(() => {
    if (!KEY) return;
    if (typeof window === "undefined") return;
    // posthog-js guards init() internally, but HMR can still double-call
    // this effect. Check a window-level flag so we're definitely a no-op
    // on the second pass.
    const w = window as unknown as { __noctua_ph_init?: boolean };
    if (w.__noctua_ph_init) return;
    w.__noctua_ph_init = true;

    posthog.init(KEY, {
      api_host: HOST,
      // We instrument explicitly; autocapture would record form inputs
      // (questions, message bodies) we never want to send off-device.
      autocapture: false,
      // Pageviews fire manually below via usePathname() because App Router
      // doesn't emit routeChangeComplete like the pages router did.
      capture_pageview: false,
      capture_pageleave: true,
      // Keep identities stable across refresh + add cookies for SSR if we
      // ever move to server-side capture.
      persistence: "localStorage+cookie",
      // Silence verbose console noise in dev; toggle via ?phdebug=1 if needed.
      loaded: () => {
        if (process.env.NODE_ENV === "development") {
          posthog.debug(false);
        }
      },
    });
  }, []);

  // ── Identify / alias as the Supabase session resolves ──
  useEffect(() => {
    if (!KEY) return;
    if (loading) return;
    if (!user) return;

    if (identifiedFor.current === user.id) return;

    if (isAnonymous) {
      // Anonymous users: use Supabase uid as distinct_id. No traits — we
      // don't know anything about them yet.
      posthog.identify(user.id, { is_anonymous: true });
      lastAnonId.current = user.id;
    } else {
      // Upgraded to an email identity. If we had previously been
      // tracking them as anon, alias() merges the two into one person
      // and we count it as a signup_completed funnel event.
      const wasAnon =
        lastAnonId.current !== null && lastAnonId.current !== user.id;
      if (wasAnon) {
        posthog.alias(user.id, lastAnonId.current!);
      }
      posthog.identify(user.id, {
        is_anonymous: false,
        // Safe to log the domain part only — the local-part is the PII.
        email_domain: user.email ? user.email.split("@")[1] : null,
      });
      if (wasAnon) {
        posthog.capture("signin_completed", {});
      }
      lastAnonId.current = null;
    }

    identifiedFor.current = user.id;
  }, [user, isAnonymous, loading]);

  // ── Pageviews on route change ──
  useEffect(() => {
    if (!KEY) return;
    if (!pathname) return;
    const qs = searchParams?.toString();
    const url = qs ? `${pathname}?${qs}` : pathname;
    posthog.capture("$pageview", { $current_url: url });
  }, [pathname, searchParams]);

  return null;
}
