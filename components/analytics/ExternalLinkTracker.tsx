"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useConsent } from "./ConsentContext";
import { track } from "@/lib/analytics";

// One delegated click listener for every link that matters to conversion
// (consent-gated like the rest of GA):
//   external_link_click  https links off-site (LinkedIn, GitHub, dev.to…)
//   email_click          mailto: links
//   resume_download      /resume.pdf
//   cta_click            internal links to /contact (which button sent them)
// Each event carries `location`, the nearest `data-track-location`, or else
// nav/footer/main, plus the page path. Without it, "someone clicked email"
// can't be told apart from "the hero email worked".

const INTERNAL_HOSTS = new Set(["hrekov.dev", "www.hrekov.dev", "localhost"]);

function locationOf(el: Element): string {
  const tagged = el.closest("[data-track-location]")?.getAttribute("data-track-location");
  if (tagged) return tagged;
  if (el.closest("nav")) return "nav";
  if (el.closest("footer")) return "footer";
  if (el.closest('[role="dialog"], [aria-modal="true"]')) return "dialog";
  const section = el.closest("section[id], [id]")?.id;
  return section ? `main#${section}` : "main";
}

function labelOf(a: HTMLAnchorElement): string {
  return (a.getAttribute("aria-label") || a.textContent || "").replace(/[→↗←]/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
}

export function ExternalLinkTracker() {
  const { analyticsAllowed } = useConsent();
  const pathname = usePathname();

  useEffect(() => {
    if (!analyticsAllowed) return;

    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      const base = { location: locationOf(anchor), page: pathname };

      if (href.startsWith("mailto:")) {
        track("email_click", base);
        return;
      }
      if (/^\/resume\.pdf(\?|#|$)/.test(href)) {
        track("resume_download", base);
        return;
      }
      if (/^\/contact(\?|#|$)/.test(href)) {
        const intent = new URLSearchParams(href.split("?")[1] ?? "").get("intent") ?? undefined;
        track("cta_click", { ...base, label: labelOf(anchor), intent });
        return;
      }
      if (!/^https?:\/\//i.test(href)) return;

      let host: string;
      try {
        host = new URL(href).host;
      } catch {
        return;
      }
      if (INTERNAL_HOSTS.has(host)) return;

      track("external_link_click", { host, url: href, ...base });
    }

    document.addEventListener("click", onClick, { capture: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
    };
  }, [analyticsAllowed, pathname]);

  return null;
}
