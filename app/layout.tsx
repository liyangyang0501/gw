import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { LocaleProvider } from "@/components/LocaleProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { PostHogTelemetry } from "@/components/PostHogProvider";
import { PWAInit } from "@/components/PWAInit";

export const metadata: Metadata = {
  title: "Noctua — Three cards. One question. After dark.",
  description:
    "A quiet place to ask what you can't ask anyone else. Meet Luna, your AI tarot reader.",
  applicationName: "Noctua",
  // Tells iOS Safari to render in standalone mode with a matching status bar
  // when the user opens the app from their home screen.
  appleWebApp: {
    capable: true,
    title: "Noctua",
    statusBarStyle: "black-translucent",
  },
  // Manifest is served by app/manifest.ts
  manifest: "/manifest.webmanifest",
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#1a130f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Prevents layout shifts from pinch-zoom in the standalone PWA shell.
  // Users can still zoom for accessibility via system-level gestures.
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <LocaleProvider>{children}</LocaleProvider>
          {/* Side-effect-only. PostHog init + identify + pageview. Kept
              outside the app tree + behind Suspense (it uses
              useSearchParams) so page HTML isn't suspended on the
              server and hydration matches cleanly. */}
          <Suspense fallback={null}>
            <PostHogTelemetry />
          </Suspense>
        </AuthProvider>
        <PWAInit />
      </body>
    </html>
  );
}
