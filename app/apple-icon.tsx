import { ImageResponse } from "next/og";

// 180×180 iOS home-screen icon. Matches the design of app/icon.tsx —
// italic amber N drawn as SVG strokes inside a double-border frame, over
// an ink background. No font dependency.

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(ellipse 80% 60% at 50% 35%, #2a1e14 0%, #1a130f 70%)",
        }}
      >
        <svg
          width="180"
          height="180"
          viewBox="0 0 100 100"
          xmlns="http://www.w3.org/2000/svg"
        >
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
      </div>
    ),
    size,
  );
}
