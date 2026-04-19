import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

// Rough RFC 5322-ish check. Good enough for a waitlist — we're not
// validating it's a real mailbox, just catching obvious typos.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Body = {
  email?: string;
  surface?: "reading" | "chat";
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return new Response("invalid json", { status: 400 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const surface = body.surface;

  if (!email || !EMAIL_RE.test(email) || email.length > 254) {
    return new Response("invalid email", { status: 400 });
  }
  if (surface !== "reading" && surface !== "chat") {
    return new Response("invalid surface", { status: 400 });
  }

  // user_id is nullable — if an anonymous user hasn't been issued a
  // session yet (unlikely because AuthProvider handles it), we still
  // capture the email. Attach whatever we have.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = createAdminClient();
  const { error } = await admin.from("waitlist_pro").insert({
    email,
    user_id: user?.id ?? null,
    surface,
  });

  // Idempotent on the email unique index — re-submissions return success.
  if (error && error.code !== "23505") {
    console.error(
      `[waitlist/pro] insert failed: code=${error.code} message=${error.message}`,
    );
    return new Response("insert failed", { status: 500 });
  }

  return Response.json({ ok: true });
}
