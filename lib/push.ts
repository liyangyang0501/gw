// Server-side Web Push helpers. Safe to import from route handlers and
// cron jobs only — never from a client component (web-push depends on
// node crypto). Uses the VAPID keys stored in env.

import webpush from "web-push";

// Initialize once per process. web-push stores the keys in module scope
// after setVapidDetails so we don't need to re-pass them on each send.
let configured = false;
function configure() {
  if (configured) return;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) {
    throw new Error(
      "Web Push is misconfigured: set NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and VAPID_SUBJECT",
    );
  }
  webpush.setVapidDetails(subject, publicKey, privateKey);
  configured = true;
}

export type PushSubscriptionRow = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

export type NotificationPayload = {
  title: string;
  body: string;
  /** URL to open when the user taps the notification. Defaults to /daily. */
  url?: string;
  /** Group/coalesce key. Same tag replaces earlier notifications. */
  tag?: string;
};

export type SendResult =
  | { kind: "ok"; endpoint: string }
  | { kind: "gone"; endpoint: string } // 404/410 — unsubscribe this endpoint
  | { kind: "error"; endpoint: string; status: number; message: string };

/**
 * Send a notification to a single subscription. Never throws — returns a
 * typed result the caller can branch on. "gone" means the push service
 * rejected the endpoint permanently (user revoked / cleared data /
 * uninstalled PWA) and we should delete the row.
 */
export async function sendToOne(
  sub: PushSubscriptionRow,
  payload: NotificationPayload,
): Promise<SendResult> {
  configure();

  const push = {
    endpoint: sub.endpoint,
    keys: { p256dh: sub.p256dh, auth: sub.auth },
  };

  try {
    await webpush.sendNotification(push, JSON.stringify(payload), {
      // TTL: how long the push service should hold the message if the
      // device is offline. 12h = enough for "daily" but not so long
      // that a 2-day-old card fires tomorrow morning.
      TTL: 12 * 60 * 60,
      // Background-ish priority; daily cards aren't urgent.
      urgency: "normal",
    });
    return { kind: "ok", endpoint: sub.endpoint };
  } catch (err) {
    const e = err as { statusCode?: number; body?: string; message?: string };
    const status = e.statusCode ?? 0;
    if (status === 404 || status === 410) {
      return { kind: "gone", endpoint: sub.endpoint };
    }
    return {
      kind: "error",
      endpoint: sub.endpoint,
      status,
      message: e.message ?? "unknown",
    };
  }
}

/**
 * Fan out the same payload to many subscriptions concurrently. Splits
 * into batches to avoid spawning 10K promises at once on a big list.
 */
export async function sendToMany(
  subs: (PushSubscriptionRow & { payload: NotificationPayload })[],
  batchSize = 50,
): Promise<SendResult[]> {
  const out: SendResult[] = [];
  for (let i = 0; i < subs.length; i += batchSize) {
    const batch = subs.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map((s) =>
        sendToOne(
          { endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth },
          s.payload,
        ),
      ),
    );
    out.push(...results);
  }
  return out;
}
