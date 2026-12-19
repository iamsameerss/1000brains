/** Turn a title into a URL slug: "Recognitions & Awards" → "recognitions-awards". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&[a-z#0-9]+;/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

/** Only these fields of a page can be set through the API. */
export function pickPageFields(body: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  if (typeof body.title === "string") out.title = body.title;
  if (typeof body.slug === "string") out.slug = slugify(body.slug);
  if (typeof body.excerpt === "string") out.excerpt = body.excerpt;
  if (typeof body.content === "string") out.content = body.content;
  if (typeof body.published === "boolean") out.published = body.published;
  return out;
}

/** Human-readable message for a failed page save. */
export function pageSaveError(error: unknown): { message: string; status: number } {
  if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
    return { message: "Another page already uses this URL slug. Choose a different one.", status: 409 };
  }
  if (error instanceof Error && error.name === "ValidationError") {
    return { message: "Check the title and URL slug (letters, numbers and dashes only).", status: 400 };
  }
  return { message: "Failed to save page", status: 500 };
}
