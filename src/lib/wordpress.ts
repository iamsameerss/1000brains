/**
 * Base URL of a WordPress site's REST API (…/wp/v2).
 *
 * Sites hosted on WordPress.com (like ssameers.wordpress.com) do not serve
 * /wp-json themselves (it returns 404); their API lives on
 * public-api.wordpress.com. Self-hosted sites use /wp-json on their own domain.
 */
export function wordpressApiBase(siteUrl = process.env.WORDPRESS_URL): string | null {
  if (!siteUrl) return null;
  try {
    const url = new URL(siteUrl);
    if (url.hostname.endsWith(".wordpress.com")) {
      return `https://public-api.wordpress.com/wp/v2/sites/${url.hostname}`;
    }
    return `${url.origin}${url.pathname.replace(/\/$/, "")}/wp-json/wp/v2`;
  } catch {
    return null;
  }
}

/** Decode the few HTML entities WordPress puts in titles (&nbsp;, &#8217; …). */
export function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .trim();
}
