import Link from "next/link";

export function Wordmark({ size = "sm" }: { size?: "sm" | "lg" }) {
  const isLarge = size === "lg";
  return (
    <Link
      href="/"
      className="inline-flex items-baseline gap-[0.35em] font-display tracking-tight"
      style={{
        color: "var(--color-paper)",
        fontSize: isLarge ? "1.9rem" : "1rem",
        fontStyle: "italic",
      }}
      aria-label="Noctua — home"
    >
      <span
        aria-hidden
        style={{
          color: "var(--color-amber)",
          fontStyle: "normal",
          fontSize: "0.85em",
          letterSpacing: "0",
          transform: "translateY(-0.05em)",
          display: "inline-block",
        }}
      >
        ✦
      </span>
      <span style={{ letterSpacing: "0.01em" }}>noctua</span>
    </Link>
  );
}
