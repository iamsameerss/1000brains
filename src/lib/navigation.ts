import type { INavigationItem } from "@/types";

type NavFields = Partial<Pick<INavigationItem, "label" | "href" | "hint" | "order" | "active">>;

/**
 * Keeps only the fields a menu item may have, and checks them.
 * Returns an error message instead when a field is invalid.
 */
export function pickNavFields(body: unknown, partial: boolean): NavFields | string {
  if (!body || typeof body !== "object") return "Invalid request body";
  const input = body as Record<string, unknown>;
  const fields: NavFields = {};

  if ("label" in input || !partial) {
    const label = typeof input.label === "string" ? input.label.trim() : "";
    if (!label || label.length > 60) return "Label is required (max 60 characters)";
    fields.label = label;
  }
  if ("href" in input || !partial) {
    const href = typeof input.href === "string" ? input.href.trim() : "";
    // Site paths ("/pages/x") or absolute http(s) links only.
    if (!/^\/(?!\/)/.test(href) && !/^https?:\/\//i.test(href)) {
      return 'Link must start with "/" or http(s)://';
    }
    fields.href = href;
  }
  if ("hint" in input) {
    const hint = typeof input.hint === "string" ? input.hint.trim() : "";
    if (hint.length > 40) return "The small words under it can have at most 40 characters";
    fields.hint = hint;
  }
  if ("order" in input) {
    const order = Number(input.order);
    if (!Number.isFinite(order)) return "Order must be a number";
    fields.order = order;
  }
  if ("active" in input) fields.active = input.active !== false;
  return fields;
}

