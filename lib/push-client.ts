// Client-side helpers for managing the user's push subscription.
// SSR-safe — every function short-circuits when window / navigator /
// SW / PushManager / Notification isn't there.

export type PushEnv = {
  /** Browser exposes Notification + Push APIs at all. */
  supported: boolean;
  /** "granted" | "denied" | "default" | null-when-unsupported. */
  permission: NotificationPermission | null;
  /** Running inside an installed PWA standalone shell.
      iOS Safari 16.4+ only delivers Web Push to apps added to the
      home screen; elsewhere standalone is a nicety but not required. */
  standalone: boolean;
  /** Subset: iOS. Useful because the "must install first" flow only
      really matters there. */
  isIOS: boolean;
};

export function probeEnv(): PushEnv {
  if (typeof window === "undefined") {
    return {
      supported: false,
      permission: null,
      standalone: false,
      isIOS: false,
    };
  }

  const supported =
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window;

  const standalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone ===
      true;

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

  return {
    supported,
    permission: supported ? Notification.permission : null,
    standalone,
    isIOS,
  };
}

/** Ensure the SW is registered + returns its registration. */
async function getRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }
  // Wait for the one registered by PWAInit. In production this resolves
  // almost immediately since the SW is already installed.
  const reg = await navigator.serviceWorker.ready;
  return reg;
}

/**
 * base64url → Uint8Array backed by a real ArrayBuffer, which is what
 * PushManager.subscribe()'s applicationServerKey expects.
 *
 * The explicit `Uint8Array<ArrayBuffer>` annotation matters: TypeScript
 * 5.7+ started distinguishing `Uint8Array<ArrayBuffer>` from the more
 * general `Uint8Array<ArrayBufferLike>` (which also covers
 * SharedArrayBuffer). PushManager's type signature requires the former
 * and rejects the wider union.
 */
function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const normal = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(normal);
  const arr = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

export type SubscribeResult =
  | { ok: true }
  | { ok: false; reason: "unsupported" | "permission-denied" | "error"; message?: string };

/**
 * Requests permission if needed, subscribes the SW to push, and posts the
 * subscription to our /api/push/subscribe endpoint. Idempotent — calling
 * twice on an already-subscribed device just re-posts to the server.
 */
export async function subscribeToPush(
  locale: "en" | "zh",
): Promise<SubscribeResult> {
  const env = probeEnv();
  if (!env.supported) return { ok: false, reason: "unsupported" };

  const vapid = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!vapid) return { ok: false, reason: "error", message: "vapid-missing" };

  if (env.permission !== "granted") {
    const got = await Notification.requestPermission();
    if (got !== "granted") return { ok: false, reason: "permission-denied" };
  }

  const reg = await getRegistration();
  if (!reg) return { ok: false, reason: "unsupported" };

  const existing = await reg.pushManager.getSubscription();
  const sub =
    existing ??
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapid),
    }));

  const json = sub.toJSON() as {
    endpoint?: string;
    keys?: { p256dh?: string; auth?: string };
  };
  if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
    return { ok: false, reason: "error", message: "incomplete-subscription" };
  }

  const res = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      endpoint: json.endpoint,
      p256dh: json.keys.p256dh,
      auth: json.keys.auth,
      locale,
      user_agent:
        typeof navigator !== "undefined" ? navigator.userAgent : undefined,
    }),
  });
  if (!res.ok) {
    return { ok: false, reason: "error", message: `server-${res.status}` };
  }
  return { ok: true };
}

export async function unsubscribeFromPush(): Promise<void> {
  const reg = await getRegistration();
  if (!reg) return;
  const sub = await reg.pushManager.getSubscription();
  if (!sub) return;
  const endpoint = sub.endpoint;
  await sub.unsubscribe();
  try {
    await fetch("/api/push/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint }),
    });
  } catch {
    /* best-effort; row will get GC'd on next failed send anyway */
  }
}

/** Does the SW already have an active PushSubscription for this origin? */
export async function getCurrentSubscription(): Promise<PushSubscription | null> {
  const reg = await getRegistration();
  if (!reg) return null;
  return reg.pushManager.getSubscription();
}
