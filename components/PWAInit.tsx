"use client";

import { useEffect } from "react";

// Registers the service worker and sets up anything else PWA-related that
// needs to happen once on app boot. Safe to mount inside <body> — does
// nothing on the server, nothing in unsupported browsers.
export function PWAInit() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    // Only register in production — dev HMR does not play well with SW
    // intercepting navigation requests.
    if (process.env.NODE_ENV !== "production") return;

    const onLoad = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((err) => {
        console.warn("[pwa] service worker registration failed:", err);
      });
    };

    if (document.readyState === "complete") {
      onLoad();
    } else {
      window.addEventListener("load", onLoad, { once: true });
      return () => window.removeEventListener("load", onLoad);
    }
  }, []);

  return null;
}
