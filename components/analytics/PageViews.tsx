"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useConsent } from "./ConsentContext";

export function PageViews() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { analyticsAllowed } = useConsent();

  useEffect(() => {
    if (!analyticsAllowed) return;
    // Not loaded yet: the GA4 init script sends the landing page itself.
    if (typeof window === "undefined" || !window.__gaPageView) return;
    // `?internal=on|off` is a switch, not part of the page (lib/analytics).
    const params = new URLSearchParams(searchParams?.toString());
    params.delete("internal");
    const search = params.toString();
    const page_path = search ? `${pathname}?${search}` : pathname;
    window.__gaPageView(page_path);
  }, [pathname, searchParams, analyticsAllowed]);

  return null;
}
