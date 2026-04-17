import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { TarotCard } from "@/components/TarotCard";
import { CARDS } from "@/lib/tarot";

// Deterministic "tonight's card" so SSR + hydration agree.
function tonightsCard() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000,
  );
  return CARDS[dayOfYear % CARDS.length];
}

export default function Home() {
  const nightly = tonightsCard();

  return (
    <>
      <header className="w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <Link
          href="/reading/new"
          className="btn-ghost"
          style={{ fontSize: "0.85rem", padding: "0.5rem 0.9rem" }}
        >
          begin
        </Link>
      </header>

      <main className="w-full flex-1">
        {/* HERO */}
        <section className="relative px-5 pt-10 pb-24 sm:pt-16 sm:pb-32 mx-auto max-w-[680px] md:max-w-none md:pl-[7vw] md:pr-0 md:grid md:grid-cols-[1.1fr_1fr] md:gap-16 md:items-center md:min-h-[85vh]">
          <div
            aria-hidden
            className="flex justify-center md:order-2 mb-10 md:mb-0 md:justify-start md:pr-[5vw]"
          >
            <div
              className="relative"
              style={{
                transform: "rotate(-6deg)",
                filter: "drop-shadow(0 30px 40px oklch(0% 0 0 / 0.5))",
              }}
            >
              <div className="card-idle">
                <TarotCard size="lg" />
              </div>
              <div
                className="absolute inset-0 -z-10 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle at 50% 40%, oklch(58% 0.12 55 / 0.35), transparent 70%)",
                  transform: "scale(1.8)",
                }}
              />
            </div>
          </div>

          <div className="md:order-1">
            <p className="font-label text-[11px] text-[var(--color-paper-faint)] mb-5">
              an ai tarot reader · for questions that keep you up
            </p>
            <h1
              className="font-display italic leading-[1.02] tracking-[-0.02em] text-[var(--color-paper)]"
              style={{ fontSize: "clamp(2.6rem, 10vw, 5.5rem)" }}
            >
              <span className="block">Three cards.</span>
              <span className="block">One question.</span>
              <span className="block" style={{ color: "var(--color-amber)" }}>
                After dark.
              </span>
            </h1>

            <p
              className="mt-8 max-w-[30ch] text-[var(--color-paper-dim)]"
              style={{ fontSize: "1.1rem", lineHeight: 1.65 }}
            >
              Luna has been listening since moons ago. Tell her what you can&apos;t
              tell anyone else. She won&apos;t tell you what to do—only what you&apos;ve
              been circling.
            </p>

            <div className="mt-10 flex items-center gap-5 flex-wrap">
              <Link href="/reading/new" className="btn-ink">
                Begin your reading
              </Link>
              <span className="font-label text-[10px] text-[var(--color-paper-faint)]">
                first one&apos;s free
              </span>
            </div>
          </div>
        </section>

        {/* MEET LUNA — like a letter */}
        <section className="px-5 py-20 mx-auto max-w-[680px] relative">
          <div
            className="absolute left-5 top-0 w-[1px] h-16"
            style={{ background: "var(--color-line)" }}
            aria-hidden
          />
          <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-6">
            a note from luna
          </p>
          <div
            className="font-body text-[var(--color-paper-dim)] max-w-[55ch]"
            style={{ fontSize: "1.15rem", lineHeight: 1.75 }}
          >
            <p className="mb-5">
              <span
                className="font-display italic float-left pr-3 pt-1"
                style={{
                  fontSize: "3.4rem",
                  lineHeight: 0.85,
                  color: "var(--color-amber)",
                }}
              >
                T
              </span>
              he cards aren&apos;t here to tell you the future. They&apos;re here so
              you can stop pretending you don&apos;t know what you know.
            </p>
            <p className="mb-5">
              I won&apos;t rush you. I won&apos;t hand you a horoscope. We&apos;ll sit for a
              minute, I&apos;ll pull three cards, and we&apos;ll talk about what they
              bring up.
            </p>
            <p
              className="font-display italic"
              style={{ color: "var(--color-paper)" }}
            >
              — Luna
            </p>
          </div>
        </section>

        {/* TONIGHT'S CARD */}
        <section className="px-5 py-20 mx-auto max-w-[680px]">
          <div className="flex items-center gap-4 mb-8">
            <div
              className="h-[1px] w-10"
              style={{ background: "var(--color-line)" }}
              aria-hidden
            />
            <p className="font-label text-[10px] text-[var(--color-paper-faint)]">
              tonight&apos;s card
            </p>
          </div>

          <div className="flex gap-6 items-start">
            <div className="shrink-0">
              <TarotCard
                size="md"
                drawn={{ card: nightly, reversed: false, position: "present" }}
                flipped
              />
            </div>
            <div className="flex-1 pt-1">
              <p
                className="font-display italic text-[var(--color-paper)] leading-tight mb-3"
                style={{ fontSize: "clamp(1.4rem, 4.5vw, 1.9rem)" }}
              >
                {nightly.name}
              </p>
              <p
                className="text-[var(--color-paper-dim)]"
                style={{ fontSize: "1rem", lineHeight: 1.6 }}
              >
                {quoteFor(nightly.id)}
              </p>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-5 pt-10 pb-24 mx-auto max-w-[680px] text-center">
          <p
            className="font-display italic text-[var(--color-paper)] mb-6"
            style={{ fontSize: "clamp(1.5rem, 5vw, 2.2rem)", lineHeight: 1.2 }}
          >
            What have you been circling?
          </p>
          <Link href="/reading/new" className="btn-ink">
            Ask Luna
          </Link>
        </section>
      </main>

      <footer className="px-5 py-10 border-t border-[var(--color-line)] text-center">
        <p className="font-label text-[9px] text-[var(--color-paper-faint)]">
          noctua · a quiet room · tarot as mirror, not fortune
        </p>
      </footer>

      <style>{`
        @keyframes card-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .card-idle {
          animation: card-float 6s ease-in-out infinite;
        }
      `}</style>
    </>
  );
}

function quoteFor(id: string): string {
  const q: Record<string, string> = {
    moon: "Not everything that feels off is a warning. Some of it is your body telling you it's finally safe to notice.",
    star: "When you're tired of looking for proof, remember you've already made it through worse without any.",
    lovers: "A choice isn't between two things. It's between who you are and who you're becoming.",
    hermit: "The lamp isn't for finding the road. It's for trusting your steps on it.",
    tower: "What's falling apart was already hollow. This isn't the ending — it's the honest part.",
    wheel: "You can't stop the turn. You can choose what you're holding when it comes back around.",
    hanged: "The view is different because you're upside-down. Let it stay that way for a minute.",
    empress: "Soft isn't the opposite of strong. Sometimes it's what strong looks like when it stops performing.",
    death: "Nothing you love is being taken. Only what you outgrew.",
    world: "You already know. You're just waiting for permission to act like you know.",
  };
  return q[id] ?? "Let the cards speak. You'll recognize the voice.";
}
