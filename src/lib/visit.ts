// Turning a request into an anonymous page view for Admin → Analytics:
// where it came from, the kind of device, and a visitor code that changes
// daily. Server only.
import { createHash } from "node:crypto";

/** Days are counted in India time, where most visitors are. */
export const ANALYTICS_TIME_ZONE = "Asia/Kolkata";

/** "YYYY-MM-DD" for a moment, in India time. */
export function dayKey(date: Date): string {
  return date.toLocaleDateString("en-CA", { timeZone: ANALYTICS_TIME_ZONE });
}

/**
 * A short one-way code for "this browser on this network, today". The salt
 * changes every day and is never stored, so codes from different days can't
 * be linked and no one can work back to the address.
 */
export function visitorCode(ip: string, userAgent: string, day: string): string {
  const secret = process.env.AUTH_SECRET || "1000brains";
  return createHash("sha256").update(`${secret}|${day}|${ip}|${userAgent}`).digest("base64url").slice(0, 16);
}

const BOT = /bot|crawl|spider|slurp|scrape|fetch|preview|headless|lighthouse|pagespeed|pingdom|uptime|monitor|facebookexternalhit|whatsapp\/|telegram|discord|curl|wget|python|node-fetch|axios|go-http|java\//i;

/** Crawlers, link previews and scripts: not people. */
export const isBot = (userAgent: string) => !userAgent || BOT.test(userAgent);

/** Mobile, Tablet or Desktop. */
export function deviceOf(ua: string): string {
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return "Tablet";
  if (/Mobi|iPhone|iPod|Android|Windows Phone/i.test(ua)) return "Mobile";
  return "Desktop";
}

export function browserOf(ua: string): string {
  if (/Edg(e|A|iOS)?\//.test(ua)) return "Edge";
  if (/OPR\/|Opera/.test(ua)) return "Opera";
  if (/SamsungBrowser/.test(ua)) return "Samsung Internet";
  if (/Firefox|FxiOS/.test(ua)) return "Firefox";
  if (/CriOS|Chrome|Chromium/.test(ua)) return "Chrome";
  if (/Safari/.test(ua)) return "Safari";
  return "Other";
}

export function osOf(ua: string): string {
  if (/Windows/.test(ua)) return "Windows";
  if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
  if (/Mac OS X|Macintosh/.test(ua)) return "macOS";
  if (/Android/.test(ua)) return "Android";
  if (/CrOS/.test(ua)) return "ChromeOS";
  if (/Linux/.test(ua)) return "Linux";
  return "Other";
}

// Referring sites, by the end of their host name. Checked in order, so more
// specific hosts (Google Scholar) come before broader ones (Google).
const SOURCES: [RegExp, string][] = [
  [/(^|\.)scholar\.google\./, "Google Scholar"],
  [/(^|\.)gemini\.google\.com$/, "Gemini"],
  [/(^|\.)mail\.google\.com$|(^|\.)outlook\.(live|office)\.com$/, "Email"],
  [/(^|\.)google\.|(^|\.)googleusercontent\.com$/, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)yahoo\./, "Yahoo"],
  [/(^|\.)yandex\./, "Yandex"],
  [/(^|\.)baidu\.com$/, "Baidu"],
  [/(^|\.)ecosia\.org$/, "Ecosia"],
  [/(^|\.)linkedin\.com$|(^|\.)lnkd\.in$/, "LinkedIn"],
  [/(^|\.)facebook\.com$|(^|\.)fb\.(com|me)$/, "Facebook"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)(x|twitter)\.com$|^t\.co$/, "X / Twitter"],
  [/(^|\.)youtube\.com$|^youtu\.be$/, "YouTube"],
  [/(^|\.)whatsapp\.(com|net)$|^wa\.me$/, "WhatsApp"],
  [/(^|\.)t\.me$|(^|\.)telegram\.org$/, "Telegram"],
  [/(^|\.)reddit\.com$/, "Reddit"],
  [/(^|\.)chatgpt\.com$|(^|\.)openai\.com$/, "ChatGPT"],
  [/(^|\.)perplexity\.ai$/, "Perplexity"],
  [/(^|\.)claude\.ai$/, "Claude"],
  [/(^|\.)copilot\.microsoft\.com$/, "Copilot"],
  [/(^|\.)wordpress\.com$|(^|\.)wp\.com$/, "WordPress blog"],
  [/(^|\.)iitgn\.ac\.in$/, "IIT Gandhinagar"],
];

/** A friendly name for where a visit came from; null when it came from this site itself. */
export function sourceOf(referrer: string | undefined, utmSource: string | undefined, ownHost: string): string | null {
  if (utmSource) {
    const named = SOURCES.find(([, label]) => label.toLowerCase() === utmSource.toLowerCase());
    return named ? named[1] : utmSource.slice(0, 40);
  }
  if (!referrer) return "Direct";
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "Direct";
  }
  if (host === ownHost.replace(/^www\./, "") || host.endsWith(".vercel.app") || host === "localhost") return null;
  return SOURCES.find(([pattern]) => pattern.test(host))?.[1] ?? host;
}
