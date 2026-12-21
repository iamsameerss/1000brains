import { NextRequest } from "next/server";
import connectDB from "@/lib/mongodb";
import PageView from "@/models/PageView";
import { browserOf, dayKey, deviceOf, isBot, osOf, sourceOf, visitorCode } from "@/lib/visit";

// POST /api/track: one page view from the public site, for Admin → Analytics.
// Sent by components/providers/SiteAnalytics. Always answers 204, so a
// visitor never sees an error from it.
const done = () => new Response(null, { status: 204 });

/** Signed in to the admin: Sir's own browsing isn't counted. */
const isAdmin = (request: NextRequest) =>
  request.cookies.getAll().some((c) => /^(__Secure-)?authjs\.session-token(\.\d+)?$/.test(c.name));

export async function POST(request: NextRequest) {
  const userAgent = request.headers.get("user-agent") ?? "";
  if (isBot(userAgent) || isAdmin(request)) return done();

  // Only from the site's own pages.
  const host = request.headers.get("host") ?? "";
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== host) return done();
    } catch {
      return done();
    }
  }

  let body: { path?: unknown; referrer?: unknown; utm?: unknown; entry?: unknown };
  try {
    body = await request.json();
  } catch {
    return done();
  }
  const path = typeof body.path === "string" ? body.path.split(/[?#]/)[0].slice(0, 300) : "";
  if (!path.startsWith("/") || /^\/(admin|api)(\/|$)/.test(path)) return done();

  const referrer = typeof body.referrer === "string" ? body.referrer.slice(0, 500) : undefined;
  const utm = typeof body.utm === "string" && body.utm.trim() ? body.utm.trim() : undefined;
  // A page opened from outside the site starts a visit; one clicked to from
  // another page of the site (or a reload) does not.
  const source = body.entry === true ? sourceOf(referrer, utm, host.split(":")[0]) : null;

  const ip = (request.headers.get("x-forwarded-for")?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "").trim();
  const country = request.headers.get("x-vercel-ip-country")?.toUpperCase();
  const at = new Date();
  const day = dayKey(at);

  try {
    await connectDB();
    await PageView.create({
      at,
      day,
      path,
      visitor: visitorCode(ip, userAgent, day),
      entry: source !== null,
      ...(source ? { source } : {}),
      device: deviceOf(userAgent),
      browser: browserOf(userAgent),
      os: osOf(userAgent),
      ...(country && /^[A-Z]{2}$/.test(country) ? { country } : {}),
    });
  } catch (error) {
    console.error("[track] could not record a page view:", error instanceof Error ? error.message : error);
  }
  return done();
}
