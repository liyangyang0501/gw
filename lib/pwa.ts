// Small helpers for PWA install detection. All safe to call from the server
// (they short-circuit when `window` is missing) except where noted.

const DISMISSED_KEY = "noctua.install.dismissed";
const INSTALLED_KEY = "noctua.install.installed";

/** Is the app currently running as an installed PWA (standalone mode)? */
export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  // Android / Chrome desktop
  if (window.matchMedia?.("(display-mode: standalone)").matches) return true;
  // iOS Safari uses a proprietary flag
  if ("standalone" in window.navigator) {
    return (window.navigator as unknown as { standalone: boolean }).standalone === true;
  }
  return false;
}

export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window);
}

export function isInstallDismissed(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(DISMISSED_KEY) === "1";
}

export function markInstallDismissed() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DISMISSED_KEY, "1");
}

export function isInstallRemembered(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(INSTALLED_KEY) === "1";
}

export function markInstalled() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(INSTALLED_KEY, "1");
}

// The beforeinstallprompt event is non-standard; type it minimally.
export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
