import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

// 404. Server component on purpose — no client state, no i18n context
// (this page renders outside the app tree when the route isn't found),
// so we keep the copy bilingual inline.
export default function NotFound() {
  return (
    <>
      <header className="w-full px-5 pt-5 pb-3">
        <Wordmark />
      </header>
      <main className="flex-1 px-5 pb-20 mx-auto w-full max-w-[560px] pt-20 sm:pt-28">
        <p className="font-label text-[10px] text-[var(--color-paper-faint)] mb-5">
          ✦
        </p>
        <h1
          className="font-display italic text-[var(--color-paper)] leading-[1.05] mb-6"
          style={{ fontSize: "clamp(2rem, 7vw, 2.8rem)" }}
        >
          That page isn&apos;t here.
        </h1>
        <p
          className="text-[var(--color-paper-dim)] max-w-[40ch] mb-3"
          style={{ fontSize: "1.05rem", lineHeight: 1.65 }}
        >
          Nothing ominous — just a link that didn&apos;t lead anywhere.
          The cards are still on the table.
        </p>
        <p
          className="text-[var(--color-paper-dim)] max-w-[40ch] mb-10"
          style={{
            fontSize: "0.95rem",
            lineHeight: 1.6,
            opacity: 0.75,
          }}
        >
          （没找到这一页——不是什么不祥之兆，就是一条不通的链接。牌还在桌上。）
        </p>
        <Link href="/" className="btn-ink">
          Go home
        </Link>
      </main>
    </>
  );
}
