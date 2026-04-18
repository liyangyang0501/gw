import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Public robots.txt.
// Everything crawlable except auth flows, private reading history,
// and the API surface. Cron endpoints sit behind CRON_SECRET so they'd
// be invisible anyway, but keeping them out of the index is cleaner.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/auth/", "/readings", "/reading/"],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
