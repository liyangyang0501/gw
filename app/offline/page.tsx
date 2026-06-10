import { Wordmark } from "@/components/Wordmark";

// Fallback page shown by the service worker when the user is offline.
// Kept intentionally simple — no i18n, no Supabase, no fetches — so it
// can render without any network round-trip.
export default function OfflinePage() {
  return (
    <>
      <header className="app-shell-header w-full px-5 pt-5 pb-3">
        <Wordmark />
      </header>
      <main className="flex-1 px-5 pb-20 mx-auto w-full max-w-[560px] pt-20 sm:pt-28">
        <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-5">
          ✦
        </p>
        <h1
          className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-6"
          style={{ fontSize: "clamp(1.9rem, 7vw, 2.6rem)" }}
        >
          You&apos;re offline.
        </h1>
        <p
          className="text-[var(--color-paper-dim)] max-w-[40ch]"
          style={{ fontSize: "1.05rem", lineHeight: 1.65 }}
        >
          Noctua needs a connection for Luna to answer. Reconnect and come
          back — she&apos;ll be here.
        </p>
      </main>
    </>
  );
}
