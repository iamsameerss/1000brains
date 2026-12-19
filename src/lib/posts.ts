/**
 * The post fields an admin may set; anything else in the request is ignored.
 * `clearSlug` is true when the address was emptied, meaning "make one from the title".
 */
export function pickPostFields(body: unknown): { fields: Record<string, unknown>; clearSlug: boolean } {
  const input = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const fields: Record<string, unknown> = {};
  for (const key of ["title", "excerpt", "content", "coverImage", "date", "published"] as const) {
    if (key in input) fields[key] = input[key];
  }
  const slug = typeof input.slug === "string" ? input.slug.trim() : undefined;
  if (slug) fields.slug = slug;
  return { fields, clearSlug: slug === "" };
}
