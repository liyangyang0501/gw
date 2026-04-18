import { ImageResponse } from "next/og";
import { promises as fs } from "node:fs";
import { join } from "node:path";

// Social share preview image (1200x630). Renders a one-off teaser the
// same way share/[id]/og does but for the site as a whole, not a
// specific reading. Used as og:image and twitter:image on every page
// where the metadata falls through to the root layout.

export const runtime = "nodejs";
export const alt = "Noctua — three cards, one question, after dark.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  // Reuse the pre-decompressed Alegreya italic TTF used by the share-card
  // pipeline so Satori has a real italic face for the wordmark.
  const alegreyaItalic = await fs.readFile(
    join(process.cwd(), "public", "fonts", "share", "alegreya-italic.ttf"),
  );

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: 1200,
          height: 630,
          display: "flex",
          backgroundColor: "#1a130f",
          backgroundImage:
            "radial-gradient(ellipse 70% 55% at 50% 35%, #2e2016 0%, #1a130f 75%)",
          color: "#ebdfca",
          fontFamily: "Alegreya",
        }}
      >
        {/* Kicker — top-left, absolute so it doesn't fight the center block. */}
        <div
          style={{
            position: "absolute",
            top: 70,
            left: 90,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 2 L13.5 10.5 L22 12 L13.5 13.5 L12 22 L10.5 13.5 L2 12 L10.5 10.5 Z"
              fill="#f0a53a"
            />
          </svg>
          <span
            style={{
              fontFamily: "Alegreya",
              fontStyle: "italic",
              letterSpacing: "0.02em",
              fontSize: 40,
              color: "#ebdfca",
            }}
          >
            noctua
          </span>
        </div>

        {/* Headline — visually centered. Absolute positioning is the only
            reliable vertical-center in Satori's Yoga implementation. */}
        <div
          style={{
            position: "absolute",
            left: 90,
            right: 90,
            top: 150,
            display: "flex",
            flexDirection: "column",
            fontStyle: "italic",
            fontSize: 112,
            lineHeight: 1.02,
            letterSpacing: "-0.02em",
          }}
        >
          <span>Three cards.</span>
          <span>One question.</span>
          <span style={{ color: "#f0a53a" }}>After dark.</span>
        </div>

        {/* Tagline — anchored near the bottom.
            Satori doesn't reliably honor `bottom: Xpx` on absolute
            children, so position with `top` from the canvas size
            (630 - tagline height - desired bottom padding). */}
        <div
          style={{
            position: "absolute",
            left: 90,
            top: 520,
            fontSize: 30,
            color: "#a69a84",
            maxWidth: 800,
            lineHeight: 1.4,
            letterSpacing: "0.01em",
          }}
        >
          An AI tarot reader for the questions that keep you up.
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Alegreya",
          data: alegreyaItalic,
          style: "italic",
          weight: 400,
        },
      ],
    },
  );
}
