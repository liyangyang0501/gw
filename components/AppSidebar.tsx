"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "./Wordmark";

const ITEMS = [
  { href: "/", label: "Home", icon: "⌂" },
  { href: "/reading/new", label: "Table", icon: "▣" },
  { href: "/chat", label: "Chat with Luna", icon: "◉" },
  { href: "/readings", label: "Journal", icon: "▤" },
  { href: "/readers", label: "Readers", icon: "♙" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="app-sidebar" aria-label="Primary navigation">
        <div className="app-sidebar__brand">
          <Wordmark />
        </div>

        <nav className="app-sidebar__nav">
          {ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "app-sidebar__item is-active" : "app-sidebar__item"}
              >
                <span aria-hidden>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="app-sidebar__bottom">
          <Link href="/pricing" className="app-sidebar__item">
            <span aria-hidden>⚙</span>
            <span>Settings</span>
          </Link>
          <div className="app-sidebar__quota">
            <p>Reading quota</p>
            <strong>3 / 10</strong>
            <span>readings used</span>
            <em>Resets in 6 days</em>
          </div>
          <p className="app-sidebar__motto">After dark is when the answers speak.</p>
        </div>
      </aside>
      <Link href="/reading/new" className="app-new-reading">
        + New reading
      </Link>
    </>
  );
}
