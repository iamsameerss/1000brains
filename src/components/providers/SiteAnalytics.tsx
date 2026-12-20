"use client";

// Vercel Web Analytics: visitors, pages, where they came from (Google, a
// direct link, LinkedIn…), country and device. Cookieless, so no consent
// banner is needed. Turned on per project in the Vercel dashboard; it does
// nothing in local development. The admin is left out, so his own editing
// visits are not counted as visitors.
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

const skipAdmin = (event: BeforeSendEvent) => (new URL(event.url).pathname.startsWith("/admin") ? null : event);

export function SiteAnalytics() {
  return <Analytics beforeSend={skipAdmin} />;
}
