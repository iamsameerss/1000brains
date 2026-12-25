// Email addresses never reach the public site as typed: spam bots read the
// page source and the data feeds, not just the visible text. Everything
// public gets the coded form, "name at iitgn dot ac dot in". Applied to all
// data for the pages in lib/data.ts and to the public feeds in
// lib/public-json.ts; the admin still sees and edits the real addresses.

/** His addresses in coded form, for when no settings are saved. Never write them out in the code. */
export const CODED_EMAILS = {
  email: "sameerss at iitgn dot ac dot in",
  gmail: "iamsameerss at gmail dot com",
} as const;

/** Where "write to me" links go instead of an email link. */
export const CONTACT_HREF = "/about#contact";

const ADDRESS = "[a-z0-9_%+-]+(?:\\.[a-z0-9_%+-]+)*(?:@|%40|&#64;)[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.[a-z]{2,}";
// Not inside a web address, such as https://site.com/@name or /photos/a@b.com
const PLAIN = new RegExp(`(?<![\\w/.%+=-])(?:mailto:)?(${ADDRESS})`, "gi");
const MAIL_LINK = /<a\b[^>]*\bhref\s*=\s*["']?mailto:([^"'?\s>]*)[^>]*>([\s\S]*?)<\/a>/gi;

const code = (address: string) => address.replace(/@|%40|&#64;/i, " at ").replace(/\./g, " dot ");

/** Text or rich HTML with every email address coded and email links turned into plain text. */
export function codeEmails(text: string): string {
  if (!/@|%40|&#64;|mailto:/i.test(text)) return text;
  // A link field that is only an email link: send people to the contact form.
  if (/^\s*mailto:/i.test(text)) return CONTACT_HREF;
  return text
    .replace(MAIL_LINK, (_, address: string, label: string) => (new RegExp(ADDRESS, "i").test(label) || !address ? label : `${label} (${address})`))
    .replace(PLAIN, (_, address: string) => code(address));
}

/** The same for every string inside plain JSON data. */
export function codeEmailsIn<T>(value: T): T {
  if (typeof value === "string") return codeEmails(value) as T;
  if (Array.isArray(value)) return value.map(codeEmailsIn) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, codeEmailsIn(v)])) as T;
  }
  return value;
}
