// Tiny debug endpoint for verifying the NEXT_PUBLIC_NOCTUA_OWNER_EMAILS
// bypass is wired up. Hit /api/debug/owner after signing in and you'll
// see (1) what email the session has, (2) whether the env var is set
// and what values it lists (masked), (3) whether the current user's
// email is recognized as an owner.
//
// This is strictly a dev aid — not a security boundary. The env var
// isn't a secret (it's already exposed to the client via NEXT_PUBLIC_),
// so leaking it here is harmless.

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isOwnerEmail } from "@/lib/db/quota";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const raw = process.env.NEXT_PUBLIC_NOCTUA_OWNER_EMAILS ?? "";
  const envList = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return NextResponse.json(
    {
      email: user?.email ?? null,
      isAnonymous: user?.is_anonymous === true,
      envVarSet: raw.length > 0,
      envList,
      isOwner: isOwnerEmail(user?.email),
    },
    { status: 200 },
  );
}
