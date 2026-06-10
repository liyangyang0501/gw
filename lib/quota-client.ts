"use client";

// Client-side reading-quota snapshot for app-shell surfaces (the sidebar
// and the journal side rails). The reading flow in app/reading/new keeps
// its own copy of this logic on purpose — it refetches on compose-phase
// re-entry rather than on navigation, and gates the submit button.

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import {
  READING_DAILY_LIMIT,
  PRO_READING_DAILY_LIMIT,
  getTodayReadings,
  isOwnerEmail,
} from "@/lib/db/quota";
import { DEFAULT_CHARACTER_ID } from "@/lib/characters";

export type ReadingQuotaSnapshot = {
  /** Readings started today; null until auth + the count resolve. */
  used: number | null;
  limit: number;
  /** True when no counter should be shown at all: signed out, owner
   *  bypass, or Pro. Pro's 100/day "limit" is an anti-abuse cap, not a
   *  product promise — surfacing it would contradict the unlimited pitch. */
  hidden: boolean;
  /** Whole hours until the next UTC-midnight reset, always >= 1. */
  resetsInHours: number;
};

export function useReadingQuota(): ReadingQuotaSnapshot {
  const { user, isAnonymous, loading } = useAuth();
  const pathname = usePathname();
  const supabase = useMemo(() => createClient(), []);
  const [used, setUsed] = useState<number | null>(null);
  const [isPro, setIsPro] = useState(false);

  // Refetch on every route change: finishing a reading always navigates,
  // and the count query is a <=3-row id fetch, cheap enough to treat
  // navigation itself as the "something may have changed" signal.
  useEffect(() => {
    if (loading || !user) return;
    let cancelled = false;
    getTodayReadings(supabase, user.id, DEFAULT_CHARACTER_ID).then((n) => {
      if (!cancelled) setUsed(n);
    });
    return () => {
      cancelled = true;
    };
  }, [loading, user, supabase, pathname]);

  useEffect(() => {
    if (!user || isAnonymous) return;
    fetch("/api/stripe/status")
      .then((r) => r.json())
      .then((d: { isPro?: boolean }) => setIsPro(Boolean(d?.isPro)))
      .catch(() => {});
  }, [user, isAnonymous]);

  const hidden = !user || isOwnerEmail(user.email) || isPro;

  const now = new Date();
  const nextUtcMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
  );
  const resetsInHours = Math.max(
    1,
    Math.ceil((nextUtcMidnight - now.getTime()) / 3_600_000),
  );

  return {
    used,
    limit: isPro ? PRO_READING_DAILY_LIMIT : READING_DAILY_LIMIT,
    hidden,
    resetsInHours,
  };
}
