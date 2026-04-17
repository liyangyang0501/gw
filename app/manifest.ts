import type { MetadataRoute } from "next";

// Web App Manifest. Next.js serves this at /manifest.webmanifest.
// The icons below are generated dynamically by the matching files in app/:
//   - app/icon.tsx       → /icon/<id>     (multiple sizes via generateImageMetadata)
//   - app/apple-icon.tsx → /apple-icon    (180x180, iOS home screen)
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Noctua",
    short_name: "Noctua",
    description:
      "Three cards. One question. After dark. Meet Luna, your AI tarot reader.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    // Matches our ink-0 palette token (globals.css: oklch(16% 0.012 50))
    background_color: "#1a130f",
    theme_color: "#1a130f",
    categories: ["lifestyle", "entertainment"],
    icons: [
      {
        src: "/icon/tab",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/icon/small",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon/large",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon/maskable",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
