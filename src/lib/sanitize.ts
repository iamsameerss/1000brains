import sanitizeHtml from "sanitize-html";

/**
 * Server-side cleaning for every rich-text field before it is stored.
 *
 * Keeps what the admin editor (Tiptap) produces and what WordPress pages
 * contain: headings, lists, links, quotes, tables, images and YouTube/Vimeo
 * embeds. Drops scripts, styles, event handlers, classes and javascript:
 * URLs, so stored HTML is safe to render with dangerouslySetInnerHTML.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "h2", "h3", "h4", "p", "br", "hr", "strong", "b", "em", "i", "u", "s",
    "a", "ul", "ol", "li", "blockquote", "code", "pre",
    "img", "figure", "figcaption", "iframe", "div",
    "table", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    iframe: ["src", "width", "height", "title", "allowfullscreen", "allow"],
    div: ["data-youtube-video"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"], iframe: ["https"] },
  allowProtocolRelative: false,
  allowedIframeHostnames: ["www.youtube.com", "youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"],
  transformTags: {
    h1: "h2",
    h5: "h4",
    h6: "h4",
    a: (tagName, attribs) => {
      const href = attribs.href ?? "";
      const external = /^https?:\/\//i.test(href);
      return {
        tagName,
        attribs: external ? { ...attribs, target: "_blank", rel: "noopener noreferrer" } : attribs,
      };
    },
  },
  // Text inside removed wrappers (span, mark, time, font...) is kept.
  disallowedTagsMode: "discard",
  // Drop images and embeds without a full web address (a rejected URL
  // leaves no src; a relative one would be a broken image).
  exclusiveFilter: (frame) =>
    (frame.tag === "iframe" || frame.tag === "img") && !/^https?:\/\//i.test(frame.attribs.src ?? ""),
};

/**
 * The editor only recognises a YouTube embed inside <div data-youtube-video>.
 * WordPress wraps embeds differently, so wrap bare iframes to keep videos
 * when an imported page is later edited.
 */
function wrapBareIframes(html: string): string {
  return html.replace(
    /(<div data-youtube-video(?:="[^"]*")?>\s*)?(<iframe\b[^>]*>\s*<\/iframe>)/g,
    (match, wrapper: string | undefined, iframe: string) =>
      wrapper ? match : `<div data-youtube-video="">${iframe}</div>`
  );
}

export function sanitizeRichText(value: unknown): string {
  if (typeof value !== "string") return "";
  const clean = wrapBareIframes(sanitizeHtml(value, OPTIONS)).trim();
  // An editor left empty produces "<p></p>".
  return clean === "<p></p>" ? "" : clean;
}

/** Plain text, for excerpts and search: tags removed, whitespace collapsed. */
export function toPlainText(html: string): string {
  // Block boundaries (paragraphs, table cells, line breaks) become spaces so
  // words from neighbouring blocks don't run together.
  const spaced = html.replace(/<(?:\/?(?:p|div|li|td|th|tr|h[1-6]|blockquote|figcaption)\b[^>]*|br\s*\/?)>/gi, " $&");
  return sanitizeHtml(spaced, { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
