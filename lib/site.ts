// Canonical site URL. Used by robots.ts / sitemap.ts / any place we
// need to emit absolute URLs. Reads from NEXT_PUBLIC_SITE_URL so each
// environment (local / preview / prod) gets the right thing; falls
// back to a sensible default.
export function siteUrl(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  if (env) return env.replace(/\/$/, "");
  // Vercel-provided fallback during preview deployments.
  const vercelUrl = process.env.NEXT_PUBLIC_VERCEL_URL;
  if (vercelUrl) return `https://${vercelUrl}`;
  return "https://noctua.app";
}
