"use client";

import { useEffect } from "react";
import Script from "next/script";
import { useConsent } from "./ConsentContext";
import { isProductionHost, persistInternalParam, readInternalFlag } from "@/lib/analytics";

export function GA4() {
  const { analyticsAllowed } = useConsent();
  const measurementId = process.env.NEXT_PUBLIC_GA_ID;

  // Runs regardless of consent, so `?internal=on` sticks even before the banner.
  useEffect(() => {
    persistInternalParam();
  }, []);

  // analyticsAllowed is false until mount, so window is safe to read below.
  if (!measurementId || !analyticsAllowed || !isProductionHost()) return null;

  // `set` before `config`: every later hit, page views included, is tagged.
  const internal = readInternalFlag() ? "gtag('set', { traffic_type: 'internal' });" : "";

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          ${internal}
          gtag('config', '${measurementId}', {
            anonymize_ip: true,
            send_page_view: false
          });
          // One page_view per path. The landing page is sent here, once gtag exists:
          // PageViews' first effect runs before this script and used to drop it.
          window.__gaPageView = function (path) {
            if (window.__gaLastPath === path) return;
            window.__gaLastPath = path;
            gtag('event', 'page_view', {
              page_location: location.origin + path,
              page_title: document.title
            });
          };
          var q = new URLSearchParams(location.search);
          q.delete('internal');
          var qs = q.toString();
          window.__gaPageView(location.pathname + (qs ? '?' + qs : ''));
        `}
      </Script>
    </>
  );
}
