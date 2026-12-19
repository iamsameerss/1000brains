import { toPlainText } from "@/lib/sanitize";
import { decodeEntities } from "@/lib/wordpress";
import { truncate } from "@/lib/utils";

/** Rich HTML as a short plain-text summary, e.g. for a meta description. */
export function plainText(html: string | undefined, maxLength: number): string {
  return html ? truncate(decodeEntities(toPlainText(html)), maxLength) : "";
}

/**
 * Whole sentences from the start of `text`, stopping once at least `minLength`
 * characters are taken, so a summary never ends mid-word.
 */
export function firstSentences(text: string, minLength: number): string {
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g);
  if (!sentences) return text;
  let out = "";
  for (const sentence of sentences) {
    out += sentence;
    if (out.length >= minLength) break;
  }
  return out.trim();
}
