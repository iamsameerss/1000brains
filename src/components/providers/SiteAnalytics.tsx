"use client";

// Visitor counting, without cookies, so no consent banner is needed:
//  - Vercel Web Analytics, seen in the Vercel dashboard (does nothing locally);
//  - our own page views, seen in Admin → Analytics: each page sends its path
//    and, for the first page of a visit, where the visitor came from.
// The admin is left out of both, so his own editing isn't counted.
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

const skipAdmin = (event: BeforeSendEvent) => (new URL(event.url).pathname.startsWith("/admin") ? null : event);

/** Set once a visit has started in this tab, so reloads and later pages aren't new visits. */
const VISIT_KEY = "1000brains:visit";

function PageViews() {
  const pathname = usePathname();
  const sent = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || sent.current === pathname) return;
    // Automated browsers (tests, scrapers) aren't people.
    if (navigator.webdriver) return;
    sent.current = pathname;

    let entry = false;
    try {
      entry = !sessionStorage.getItem(VISIT_KEY);
      sessionStorage.setItem(VISIT_KEY, "1");
    } catch {
      // Storage blocked: count it as a page within a visit.
    }
    const utm = new URLSearchParams(window.location.search).get("utm_source") ?? undefined;
    const body = JSON.stringify({ path: pathname, entry, referrer: entry ? document.referrer : undefined, utm: entry ? utm : undefined });
    fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  }, [pathname]);

  return null;
}

export function SiteAnalytics() {
  return (
    <>
      <Analytics beforeSend={skipAdmin} />
      <PageViews />
    </>
  );
}
