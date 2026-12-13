type GtagFn = (
  command: "config" | "event" | "js" | "set" | "consent",
  targetOrEvent: string | Date,
  params?: Record<string, unknown>,
) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
    dataLayer?: unknown[];
    /** Sends one page_view per path; defined by the GA4 init script (components/analytics/GA4). */
    __gaPageView?: (path: string) => void;
  }
}

export function track(event: string, params?: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, params);
}

// Data hygiene (spec 33 addendum, 2026-11-28). Before this, localhost and
// Vercel previews wrote to the real property: 72 of 181 sessions.
const PRODUCTION_HOSTS = new Set(["hrekov.dev", "www.hrekov.dev"]);

/** GA loads only on the production host; dev and previews never report. */
export function isProductionHost(): boolean {
  return typeof window !== "undefined" && PRODUCTION_HOSTS.has(window.location.hostname);
}

const INTERNAL_COOKIE = "ga-internal";
const TWO_YEARS = 60 * 60 * 24 * 730;

/**
 * Ruslan's own visits. Open any page with `?internal=on` once per device
 * (`?internal=off` undoes it). Events then carry `traffic_type=internal`,
 * which GA's "Internal Traffic" data filter drops. A cookie, not an IP rule,
 * because he travels.
 */
export function readInternalFlag(): boolean {
  if (typeof document === "undefined") return false;
  const param = new URLSearchParams(window.location.search).get("internal");
  if (param === "on") return true;
  if (param === "off") return false;
  return document.cookie.split("; ").includes(`${INTERNAL_COOKIE}=1`);
}

/** Persists `?internal=on|off` and strips it from the address bar. */
export function persistInternalParam(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  const param = url.searchParams.get("internal");
  if (param !== "on" && param !== "off") return;
  document.cookie =
    param === "on"
      ? `${INTERNAL_COOKIE}=1; Max-Age=${TWO_YEARS}; Path=/; SameSite=Lax`
      : `${INTERNAL_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
  url.searchParams.delete("internal");
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  console.info(`[analytics] internal traffic ${param}`);
}
