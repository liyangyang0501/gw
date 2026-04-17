// Noctua service worker — minimal.
//
// Purpose:
// 1. Make the app installable on Chrome/Android (install prompt requires an
//    active SW).
// 2. Provide a basic offline shell — if the network is unreachable, show
//    the last-cached landing page instead of Chrome's dinosaur.
//
// We intentionally do NOT cache anything dynamic (readings, API calls,
// auth cookies). Everything that matters lives in Supabase and we only
// want fresh copies.

const VERSION = "v1";
const SHELL_CACHE = `noctua-shell-${VERSION}`;
const OFFLINE_URL = "/offline";

// Pre-cache just the offline fallback page. Everything else is network-first.
const PRECACHE_URLS = [OFFLINE_URL];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE_URLS)),
  );
  // Activate the new SW immediately instead of waiting for all tabs to close.
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Purge old caches from previous versions.
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith("noctua-") && k !== SHELL_CACHE)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

// ── Web Push ─────────────────────────────────────────────────
// Server sends a JSON payload via web-push: { title, body, url, tag? }.
// We never rely on the push event to fetch more data — the payload is
// the whole message so offline devices still render correctly on the
// next wake.
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    // Some push services deliver plain text; treat as body.
    data = { body: event.data ? event.data.text() : "" };
  }

  const title = data.title || "Noctua";
  const options = {
    body: data.body || "",
    icon: "/apple-icon",
    badge: "/icon/tab",
    tag: data.tag || "noctua-daily",
    // renotify=false prevents the phone from buzzing twice if the same
    // tag is re-sent within the day (e.g. cron retry).
    renotify: false,
    data: { url: data.url || "/daily" },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    (async () => {
      // If a tab is already open, focus it instead of spawning a new one.
      const allClients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of allClients) {
        if ("focus" in client) {
          try {
            await client.navigate(url);
          } catch {
            // Some browsers throw on cross-scope navigate; ignore.
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(url);
      }
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Never touch API, auth, or Supabase traffic — always hit the network.
  const url = new URL(request.url);
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/auth/") ||
    url.origin !== self.location.origin
  ) {
    return; // let browser handle
  }

  // Only intercept GET document navigations. POST / XHR passes through.
  if (request.mode !== "navigate") return;

  event.respondWith(
    (async () => {
      try {
        // Network first — we want fresh content when online.
        return await fetch(request);
      } catch {
        // Offline: serve cached offline page.
        const cache = await caches.open(SHELL_CACHE);
        const cached = await cache.match(OFFLINE_URL);
        return (
          cached ??
          new Response(
            "<h1>You're offline</h1><p>Noctua needs a connection for live readings.</p>",
            { headers: { "Content-Type": "text/html" } },
          )
        );
      }
    })(),
  );
});
