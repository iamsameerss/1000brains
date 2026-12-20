import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { auth } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import { saveErrorResponse } from "@/lib/api-errors";
import { revalidateSite } from "@/lib/revalidate";
import type { ImportedRow, RawRow } from "@/lib/content-sheet";
import { checkRow, copyImage, existingItems, identity, MODELS, rowLabel, tabFor } from "@/lib/content-sheet-import";

// Each picture is copied to our storage, which takes a moment per picture.
export const maxDuration = 60;

/** Rows per request: small, so a long sheet shows progress and no request runs long. */
const MAX_ITEMS = 5;

interface Body {
  collection: string;
  items: { row: number; raw: RawRow; update?: string }[];
}

// POST /api/admin/import/sheet/items — Save checked rows from a content sheet: new ones as drafts, or onto the item chosen to update (admin only)
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const tab = tabFor(body?.collection);
  if (!tab || !Array.isArray(body.items) || body.items.length === 0 || body.items.length > MAX_ITEMS) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    await connectDB();
    const Model = MODELS[tab.collection];
    const existing = await existingItems(tab.collection);
    const results: ImportedRow[] = [];

    for (const item of body.items) {
      const row = Number(item.row) || 0;
      const { data, errors } = checkRow(tab, item.raw ?? {});
      if (errors.length) {
        results.push({ row, status: "failed", message: errors.join(" "), warnings: [] });
        continue;
      }
      const updateId = item.update && isValidObjectId(item.update) ? item.update : null;
      const match = existing.get(identity(tab.collection, data));
      if (!updateId && match) {
        results.push({ row, status: "skipped", message: `Already in the admin as “${match.label}”.`, warnings: [] });
        continue;
      }

      // Copy the pictures; one that fails is left out rather than failing the row.
      const warnings: string[] = [];
      const name = rowLabel(tab, item.raw);
      const copy = async (url: string) => {
        try {
          return await copyImage(url, name);
        } catch (err) {
          warnings.push(`A picture was left out: ${err instanceof Error && err.name !== "TimeoutError" ? err.message : "the link didn't open"}.`);
          return null;
        }
      };
      for (const col of tab.columns) {
        if (col.kind === "image" && typeof data[col.key] === "string") {
          const url = await copy(data[col.key] as string);
          if (url) data[col.key] = url;
          else delete data[col.key];
        } else if (col.kind === "images" && Array.isArray(data[col.key])) {
          const urls: string[] = [];
          for (const u of data[col.key] as string[]) {
            const url = await copy(u);
            if (url) urls.push(url);
          }
          if (urls.length) data[col.key] = urls;
          else delete data[col.key];
        }
      }

      try {
        if (updateId) {
          // Only what the sheet fills in changes; empty cells keep what's there.
          const doc = await Model.findById(updateId);
          if (!doc) {
            results.push({ row, status: "failed", message: "The item to update is no longer in the admin.", warnings });
            continue;
          }
          doc.set(data);
          await doc.save();
          results.push({ row, status: "updated", warnings });
        } else {
          // New items arrive as drafts.
          const doc = await Model.create({ ...data, published: false });
          existing.set(identity(tab.collection, data), { id: String(doc._id), label: name, published: false });
          results.push({ row, status: "added", warnings });
        }
      } catch (err) {
        const res = saveErrorResponse(err, "Couldn't save this row.");
        const message = ((await res.json()) as { error?: string }).error;
        results.push({ row, status: "failed", message: message || "Couldn't save this row.", warnings });
      }
    }

    if (results.some((r) => r.status === "added" || r.status === "updated")) revalidateSite();
    return NextResponse.json({ results });
  } catch (error) {
    console.error("Sheet import failed", error);
    return NextResponse.json({ error: "The import stopped. Please try again." }, { status: 500 });
  }
}
