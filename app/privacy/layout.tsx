import type { Metadata } from "next";

// Server-component layout exists solely to attach metadata. The page itself
// is a "use client" component (locale switching happens in the browser),
// which can't export metadata directly.
const TITLE = "Privacy · Noctua";
const DESCRIPTION =
  "What Noctua keeps when you talk to Luna, what we never do with it, and how to delete your readings.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "article",
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
  },
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
