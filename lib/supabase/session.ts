import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refreshes the Supabase auth session cookie on every request. Required by
// @supabase/ssr so that sessions don't silently expire between navigations.
// Called from the top-level `proxy.ts` (Next.js 16 renamed middleware).
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  // Do NOT remove — this call is what actually refreshes the token.
  const { error } = await supabase.auth.getUser();

  // If the cookie carries a JWT whose `sub` no longer maps to a real user
  // (deleted account, wiped dev DB, project switch) every subsequent
  // request would fail with `user_not_found`. Clear the dead cookie via
  // signOut(local) — the setAll callback above writes the cleared cookies
  // onto `response`, so the next request starts fresh.
  if (error && isStaleSessionError(error.code)) {
    await supabase.auth.signOut({ scope: "local" });
  }

  return response;
}

function isStaleSessionError(code: string | undefined): boolean {
  return (
    code === "user_not_found" ||
    code === "session_not_found" ||
    code === "bad_jwt" ||
    code === "refresh_token_not_found"
  );
}
