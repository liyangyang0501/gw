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
  /** Sign in with email + password. */
  signInWithPassword: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null }>;
  /** Create a new account (or convert an anonymous user to a permanent
   *  email+password user when one exists). If Supabase requires email
   *  verification, `needsVerification` is true and the user must click
   *  the link in their inbox before they can sign in. */
  signUp: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null; needsVerification: boolean }>;
  /** Send a password-reset link to the given email. */
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  /** Called on the /auth/reset page after the user arrives via the reset
   *  email link — updates the logged-in session's password. */
  updatePassword: (password: string) => Promise<{ error: string | null }>;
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

  const signInWithPassword = useCallback(
    async (email: string, password: string) => {
      const trimmed = email.trim();
      if (!trimmed || !password) return { error: "credentials required" };
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmed,
        password,
      });
      return { error: error?.message ?? null };
    },
    [supabase],
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      const trimmed = email.trim();
      if (!trimmed || !password) {
        return { error: "credentials required", needsVerification: false };
      }

      const emailRedirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/callback`
          : undefined;

      // If the user is currently anonymous, convert their anon account
      // into a permanent email+password user. Preserves any in-flight
      // readings tied to that anonymous user_id. If the email is already
      // registered to another user, updateUser fails — bubble that up so
      // the register page can tell them to sign in instead.
      const isAnon = session?.user?.is_anonymous === true;
      if (isAnon) {
        const { error } = await supabase.auth.updateUser({
          email: trimmed,
          password,
        });
        if (error) return { error: error.message, needsVerification: false };
        // Supabase still requires email confirmation for the newly linked
        // email before password sign-in works.
        return { error: null, needsVerification: true };
      }

      const { data, error } = await supabase.auth.signUp({
        email: trimmed,
        password,
        options: { emailRedirectTo },
      });
      if (error) return { error: error.message, needsVerification: false };
      // When email confirmation is required, signUp returns a user row
      // but no session. We use that to drive the "check your email" screen.
      const needsVerification = !data.session;
      return { error: null, needsVerification };
    },
    [supabase, session],
  );

  const sendPasswordReset = useCallback(
    async (email: string) => {
      const trimmed = email.trim();
      if (!trimmed) return { error: "email required" };
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/reset`
          : undefined;
      const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
        redirectTo,
      });
      return { error: error?.message ?? null };
    },
    [supabase],
  );

  const updatePassword = useCallback(
    async (password: string) => {
      if (!password) return { error: "password required" };
      const { error } = await supabase.auth.updateUser({ password });
      return { error: error?.message ?? null };
    },
    [supabase],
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
      signInWithPassword,
      signUp,
      sendPasswordReset,
      updatePassword,
      signOut,
    };
  }, [
    session,
    loading,
    signInWithPassword,
    signUp,
    sendPasswordReset,
    updatePassword,
    signOut,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
