import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Static sitemap for public pages. User-specific pages (/readings,
// /readings/[id]) are intentionally excluded — they're gated by auth
// and have no SEO value.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = siteUrl();
  return [
    {
      url: `${base}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/daily`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${base}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${base}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
