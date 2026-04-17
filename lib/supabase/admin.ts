import { createClient as createJsClient } from "@supabase/supabase-js";

// Service-role Supabase client. Bypasses RLS — use ONLY from server-side
// code (route handlers, server actions, cron jobs). The service role key
// must NEVER be exposed to the client; that's why the env var isn't
// prefixed NEXT_PUBLIC_.
//
// This file intentionally doesn't live under the browser- / server-cookie-
// aware helpers because this client isn't cookie-bound: it's always us
// talking to the database as the backend, not impersonating a user.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase admin client requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY",
    );
  }
  return createJsClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
