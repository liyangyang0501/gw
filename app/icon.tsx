import { ImageResponse } from "next/og";

// Generates all PNG icons Noctua needs except apple-icon (that one has its
// own file because iOS requires 180×180 specifically).
//
// The N is drawn as pure SVG paths inside a rectangle frame — no font
// dependency, so the icon renders identically at every size, on every
// runtime, regardless of whether Google Fonts is reachable.
//
// Design rationale: echoes the tarot-card back pattern used throughout
// the app (thin amber border + centered italic N).

type IconId = "tab" | "small" | "large" | "maskable";

const SIZES: Record<IconId, { px: number; padding: number; showFrame: boolean }> =
  {
    // 32 is too small for the card-frame detail to read clearly.
    tab: { px: 32, padding: 0, showFrame: false },
    small: { px: 192, padding: 0, showFrame: true },
    large: { px: 512, padding: 0, showFrame: true },
    // Maskable: Android crops to a safe zone (central ~60%). Inset the
    // artwork AND drop the frame so nothing is cropped at the edge.
    maskable: { px: 512, padding: 90, showFrame: false },
  };

export function generateImageMetadata() {
  return (Object.entries(SIZES) as [IconId, (typeof SIZES)[IconId]][]).map(
    ([id, cfg]) => ({
      id,
      contentType: "image/png",
      size: { width: cfg.px, height: cfg.px },
    }),
  );
}

export default async function Icon({ id }: { id: Promise<IconId> }) {
  const key = (await id) as IconId;
  const cfg = SIZES[key] ?? SIZES.large;

  const inner = cfg.px - cfg.padding * 2;

  // SVG is drawn on a 100×100 viewBox and scaled — keeps measurements
  // consistent across the four output sizes.
  const svg = (
    <svg
      width={inner}
      height={inner}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Satori (next/og) can't serialize React fragments inside an SVG,
          so wrap the double-border motif in a <g> element instead. */}
      {cfg.showFrame && (
        <g>
          {/* Outer hairline border */}
          <rect
            x="8"
            y="8"
            width="84"
            height="84"
            fill="none"
            stroke="#f0a53a"
            strokeOpacity="0.55"
            strokeWidth="0.9"
          />
          {/* Inner hairline, tighter — the "double border" motif from TarotCard */}
          <rect
            x="12"
            y="12"
            width="76"
            height="76"
            fill="none"
            stroke="#f0a53a"
            strokeOpacity="0.3"
            strokeWidth="0.5"
          />
        </g>
      )}

      {/* Italic N as a single polyline path: bottom-left → top-left →
          bottom-right → top-right. Connected path + round joins avoids the
          square-cap overlap artifacts you get with three separate <line>s.
          Skewed ~8° to mimic italic Redaction / Alegreya italic. */}
      <path
        d="M30 74 L30 26 L70 74 L70 26"
        stroke="#f0a53a"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        transform="translate(50 50) skewX(-8) translate(-50 -50)"
      />
    </svg>
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          // Ink background + subtle radial warmth matching the lamp vignette
          background:
            "radial-gradient(ellipse 80% 60% at 50% 35%, #2a1e14 0%, #1a130f 70%)",
          padding: cfg.padding,
        }}
      >
        {svg}
      </div>
    ),
    { width: cfg.px, height: cfg.px },
  );
}
