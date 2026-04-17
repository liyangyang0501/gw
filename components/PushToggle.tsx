"use client";

import { useEffect, useState } from "react";
import { useLocale } from "./LocaleProvider";
import { track } from "@/lib/analytics";
import {
  probeEnv,
  subscribeToPush,
  unsubscribeFromPush,
  getCurrentSubscription,
  type PushEnv,
} from "@/lib/push-client";

// Tiny inline toggle that lives on /daily. Tells the user the state it's
// in and short-circuits on the surfaces where push simply can't work
// (unsupported browser, iOS not installed as PWA, permission denied).
//
// We intentionally *don't* auto-nag or pop a modal — the user has to
// click the button. This is the opposite of the install prompt, which
// surfaces itself. Push notifications are only valuable to users who
// already like the daily card enough to ask for them.
export function PushToggle() {
  const { t, locale } = useLocale();
  const [env, setEnv] = useState<PushEnv | null>(null);
  const [subscribed, setSubscribed] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const e = probeEnv();
      const sub = e.supported ? await getCurrentSubscription() : null;
      if (cancelled) return;
      setEnv(e);
      setSubscribed(!!sub);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleEnable() {
    if (!env?.supported || pending) return;
    setPending(true);
    setErr(null);
    track("push_enable_clicked", { surface: "daily_page" });

    const res = await subscribeToPush(locale);

    if (res.ok) {
      track("push_permission_granted", {});
      track("push_subscribed", { locale });
      setSubscribed(true);
      // Re-probe permission in case the user accepted the OS dialog
      setEnv(probeEnv());
    } else if (res.reason === "permission-denied") {
      track("push_permission_denied", {});
      setEnv(probeEnv());
    } else {
      setErr(res.message ?? res.reason);
    }
    setPending(false);
  }

  async function handleDisable() {
    if (pending) return;
    setPending(true);
    setErr(null);
    await unsubscribeFromPush();
    track("push_unsubscribed", {});
    setSubscribed(false);
    setPending(false);
  }

  // Render nothing on the server / before probe.
  if (!env) return null;

  // Unsupported (old Safari desktop, Firefox Private, etc.)
  if (!env.supported) {
    return <Note text={t("push.unsupported")} />;
  }

  // iOS requires the PWA to be installed before push works.
  if (env.isIOS && !env.standalone) {
    return <Note text={t("push.ios.needs_install")} />;
  }

  // Browser permission was denied — can't re-prompt from JS; instruct.
  if (env.permission === "denied") {
    return <Note text={t("push.denied.hint")} />;
  }

  // Subscribed: show a quiet "on" indicator + tiny off-switch
  if (subscribed) {
    return (
      <div className="flex items-center gap-3">
        <span className="font-label text-[10px] text-[var(--color-paper-faint)]">
          {t("push.label")}
        </span>
        <span
          className="font-label text-[10px]"
          style={{ color: "var(--color-amber)" }}
        >
          {t("push.enabled")}
        </span>
        <button
          type="button"
          onClick={handleDisable}
          disabled={pending}
          className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors disabled:opacity-40"
        >
          · {t("push.turn_off")}
        </button>
      </div>
    );
  }

  // Default / not yet prompted
  return (
    <div className="flex items-center gap-3">
      <span className="font-label text-[10px] text-[var(--color-paper-faint)]">
        {t("push.label")}
      </span>
      <button
        type="button"
        onClick={handleEnable}
        disabled={pending}
        className="font-label text-[10px] text-[var(--color-amber)] hover:text-[var(--color-paper)] transition-colors disabled:opacity-40"
      >
        {pending ? t("push.working") : t("push.enable")}
      </button>
      {err && (
        <span
          className="font-label text-[10px]"
          style={{ color: "var(--color-wine)" }}
        >
          {t("push.error.generic")}
        </span>
      )}
    </div>
  );
}

function Note({ text }: { text: string }) {
  return (
    <p
      className="font-label text-[10px] text-[var(--color-paper-faint)] max-w-[38ch] leading-[1.5]"
      style={{ textTransform: "none", letterSpacing: "0.02em" }}
    >
      {text}
    </p>
  );
}
