import { createClient } from "@/lib/supabase/server";
import { getOrCreateShareToken } from "@/lib/db/share";
import { siteUrl } from "@/lib/site";

export const runtime = "nodejs";

// POST /api/reading/[id]/share
// Generates (or returns existing) public share token for a reading.
// Caller must be authenticated AND own the reading; the helper enforces
// that via RLS + explicit user_id match. Idempotent — repeat calls
// return the same token.
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("unauthorized", { status: 401 });

  const token = await getOrCreateShareToken(supabase, id, user.id);
  if (!token) return new Response("reading not found", { status: 404 });

  return Response.json({
    token,
    url: `${siteUrl()}/share/${token}`,
    og_url: `${siteUrl()}/api/share/${token}/og`,
  });
}
