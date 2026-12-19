import type { Model, Schema } from "mongoose";
import { slugify } from "@/lib/pages";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** `base`, or `base-2`, `base-3`… — the first one no other document uses. */
export async function uniqueSlug(model: Model<unknown>, base: string, excludeId?: unknown): Promise<string> {
  const root = base || "item";
  let slug = root;
  for (let n = 2; await model.exists({ slug, _id: { $ne: excludeId } }); n++) slug = `${root}-${n}`;
  return slug;
}

/**
 * Gives a model a unique URL slug, made from `source` (the title) when a
 * document is first saved. It is not changed when the title is edited later,
 * so links to the page keep working.
 */
export function slugPlugin(schema: Schema, source = "title") {
  schema.add({
    slug: { type: String, trim: true, lowercase: true, match: SLUG_PATTERN, maxlength: 140 },
  });
  schema.index({ slug: 1 }, { unique: true, sparse: true });
  schema.pre("validate", async function () {
    if (this.get("slug")) return;
    const base = slugify(String(this.get(source) ?? "")).slice(0, 120).replace(/-+$/, "");
    this.set("slug", await uniqueSlug(this.constructor as Model<unknown>, base, this._id));
  });
}
