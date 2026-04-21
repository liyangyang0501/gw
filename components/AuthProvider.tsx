"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

type AuthState = {
  user: User | null;
  session: Session | null;
  /** True while we're still figuring out the initial auth state. */
  loading: boolean;
  /**
   * True if the user is anonymous (signed in but never linked an email).
   * Anonymous users persist across sessions via localStorage, but can't
   * reach their data from another device until they upgrade via magic link.
   */
  isAnonymous: boolean;
  /** Send a magic link to the given email. */
  signInWithEmail: (email: string) => Promise<{ error: string | null }>;
  /** Sign out — returns to an anonymous session on next load. */
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  // Guards against double-firing anonymous sign-in in React strict mode
  const anonSignInStarted = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;

      if (data.session) {
        // Session exists in storage — but if the tab sat idle long enough
        // for access_token to expire AND the refresh timer didn't catch
        // the wake-up, Supabase won't auto-refresh on demand. Verify the
        // session is still alive; if refresh fails (refresh_token also
        // stale) drop it and re-anon.
        const expiresAtMs = (data.session.expires_at ?? 0) * 1000;
        const stillFresh = expiresAtMs > Date.now() + 60_000; // 1-min buffer

        if (stillFresh) {
          setSession(data.session);
          setLoading(false);
          return;
        }

        const { data: refreshed, error: refreshErr } =
          await supabase.auth.refreshSession();
        if (cancelled) return;

        if (!refreshErr && refreshed.session) {
          setSession(refreshed.session);
          setLoading(false);
          return;
        }

        // Refresh failed — the whole session is dead. Fall through to
        // anonymous re-signup below so the app stays usable.
        console.warn(
          "[auth] stale session refresh failed, starting fresh anonymous:",
          refreshErr?.message,
        );
        await supabase.auth.signOut();
      }

      // No session (or we just cleared a dead one) — sign in anonymously
      // so the app is immediately usable and any reading they start is
      // saved.
      if (anonSignInStarted.current) return;
      anonSignInStarted.current = true;

      const { data: anonData, error } = await supabase.auth.signInAnonymously();
      if (cancelled) return;

      if (error) {
        console.error("[auth] anonymous sign-in failed:", error);
        setLoading(false);
        return;
      }

      setSession(anonData.session);
      setLoading(false);
    }

    bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setLoading(false);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const signInWithEmail = useCallback(
    async (email: string) => {
      const trimmed = email.trim();
      if (!trimmed) return { error: "email required" };

      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/callback`
          : undefined;

      // If the user is currently anonymous, try to link the email to the
      // existing anonymous account first — that way their in-flight
      // readings carry over. If the email is already registered to
      // another (non-anonymous) account, updateUser fails; fall back to
      // a normal magic-link sign-in so the user lands back in their
      // original account instead of getting a blanket "try again" error.
      const isAnon = session?.user?.is_anonymous === true;

      if (isAnon) {
        const { error } = await supabase.auth.updateUser({ email: trimmed });
        if (!error) return { error: null };

        // Detect "this email is already on another user" and retry via OTP.
        // Supabase uses varied error shapes across versions; match broadly.
        const msg = (error.message ?? "").toLowerCase();
        const code = (error as unknown as { code?: string }).code ?? "";
        const emailAlreadyTaken =
          code === "email_exists" ||
          code === "user_already_exists" ||
          /already|exists|registered|taken/i.test(msg);
        if (!emailAlreadyTaken) {
          return { error: error.message };
        }
        // fall through to signInWithOtp
      }

      const { error } = await supabase.auth.signInWithOtp({
        email: trimmed,
        options: { emailRedirectTo: redirectTo },
      });
      return { error: error?.message ?? null };
    },
    [supabase, session],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    // The onAuthStateChange listener + bootstrap will handle re-creating
    // an anonymous session on next load.
    setSession(null);
  }, [supabase]);

  const value = useMemo<AuthState>(() => {
    const user = session?.user ?? null;
    return {
      user,
      session,
      loading,
      isAnonymous: user?.is_anonymous === true,
      signInWithEmail,
      signOut,
    };
  }, [session, loading, signInWithEmail, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
