import { NextResponse } from "next/server";
import { Error as MongooseError } from "mongoose";

const FIELD_LABELS: Record<string, string> = { url: "URL", videoUrl: "video URL", pdfUrl: "PDF link", doi: "DOI" };
const label = (path: string) => FIELD_LABELS[path] ?? path.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();

/** What went wrong with one field, in words an editor understands. */
function describe(error: MongooseError.ValidatorError | MongooseError.CastError): string {
  const field = label(error.path);
  if (error instanceof MongooseError.CastError) return `The ${field} has an invalid value.`;
  switch (error.kind) {
    case "required":
      return `The ${field} is required.`;
    case "enum":
      {
      const allowed = (error.properties as { enumValues?: string[] } | undefined)?.enumValues;
      return allowed ? `The ${field} must be one of: ${allowed.join(", ")}.` : `The ${field} has an invalid value.`;
    }
    case "min":
    case "max":
    case "minlength":
    case "maxlength":
      return `The ${field} is out of range (${error.message.replace(/^Path `[^`]+` /, "")})`;
    case "regexp":
      return `The ${field} has an invalid format.`;
    default:
      return error.message;
  }
}

/**
 * The response for a failed create/update: 400 with the reasons for bad input,
 * 409 for a duplicate, otherwise 500 (and the error is logged on the server).
 */
export function saveErrorResponse(error: unknown, fallback: string) {
  if (error instanceof MongooseError.ValidationError) {
    const reasons = Object.values(error.errors).map(describe);
    return NextResponse.json({ error: reasons.join(" "), fields: Object.keys(error.errors) }, { status: 400 });
  }
  if (error instanceof MongooseError.CastError) {
    return NextResponse.json({ error: describe(error), fields: [error.path] }, { status: 400 });
  }
  if (error instanceof SyntaxError) {
    return NextResponse.json({ error: "The request was not valid JSON." }, { status: 400 });
  }
  if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
    const field = Object.keys((error as { keyValue?: object }).keyValue ?? {})[0];
    return NextResponse.json(
      { error: field ? `Another item already uses this ${label(field)}.` : "This item already exists." },
      { status: 409 }
    );
  }
  console.error(fallback, error);
  return NextResponse.json({ error: fallback }, { status: 500 });
}
