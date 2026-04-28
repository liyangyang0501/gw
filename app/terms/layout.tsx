import type { Metadata } from "next";

// Server-component layout exists solely to attach metadata. The page itself
// is a "use client" component (locale switching happens in the browser),
// which can't export metadata directly.
const TITLE = "Terms & disclaimer · Noctua";
const DESCRIPTION =
  "Noctua is a reflection tool, not a fortune teller. The rules of the road for using it, and what Luna is and isn't.";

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
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
};

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
