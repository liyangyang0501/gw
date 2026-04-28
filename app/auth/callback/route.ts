import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Magic-link callback. Supabase redirects the user here after they click
// the link in their email. We exchange the `code` query param for a session
// and send them back to the app.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  // Only follow `next` when it's an in-app relative path. Critical: passing
  // an attacker-supplied absolute URL like `?next=https://evil.com` to
  // `new URL(next, origin)` returns the absolute URL — the base is ignored
  // when the first arg already has a scheme — so this becomes an open
  // redirect at the highest-trust moment (just-authenticated user). Same
  // for protocol-relative `//evil.com`. Allowlist relative-only.
  const nextParam = url.searchParams.get("next");
  const next =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/";

  if (!code) {
    return NextResponse.redirect(new URL("/auth/signin?e=missing_code", url.origin));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("[auth/callback] exchange failed:", error);
    return NextResponse.redirect(new URL("/auth/signin?e=bad_code", url.origin));
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
