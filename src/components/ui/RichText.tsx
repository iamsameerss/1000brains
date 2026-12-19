import { cn } from "@/lib/utils";

/**
 * Renders rich text written in the admin editor. The HTML is sanitized on
 * the server before it is stored (src/lib/sanitize.ts), so it is safe here.
 */
export default function RichText({ html, className }: { html?: string; className?: string }) {
  if (!html) return null;
  return <div className={cn("rich-text", className)} dangerouslySetInnerHTML={{ __html: html }} />;
}
