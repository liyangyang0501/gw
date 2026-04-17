"use client";

import { createBrowserClient } from "@supabase/ssr";

// Browser-side Supabase client. Use inside "use client" components and hooks.
// The session lives in cookies (SSR-friendly) so server components can read it.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
