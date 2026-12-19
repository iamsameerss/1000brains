import { toPlainText } from "@/lib/sanitize";
import { decodeEntities } from "@/lib/wordpress";
import { truncate } from "@/lib/utils";

/** Rich HTML as a short plain-text summary, e.g. for a meta description. */
export function plainText(html: string | undefined, maxLength: number): string {
  return html ? truncate(decodeEntities(toPlainText(html)), maxLength) : "";
}
