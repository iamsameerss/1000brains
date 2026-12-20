import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import type { CheckedSheet, CheckedSheetRow } from "@/lib/content-sheet";
import { checkImages, checkRow, existingItems, identity, readSheet, rowLabel } from "@/lib/content-sheet-import";

// Checking every picture link can take a little while on a long sheet.
export const maxDuration = 60;

// Vercel functions accept request bodies up to 4.5 MB.
const MAX_BYTES = 4 * 1024 * 1024;

// POST /api/admin/import/sheet — Read a filled-in content sheet and check every row, without saving anything (admin only)
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return NextResponse.json({ error: "The file didn't arrive. Please try again." }, { status: 400 });
  }
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "The file is larger than 4 MB. Split it into two files." }, { status: 400 });
  if (!/\.xlsx$/i.test(file.name)) {
    return NextResponse.json({ error: "Please upload an Excel file (.xlsx). In Google Sheets: File → Download → Microsoft Excel (.xlsx)." }, { status: 400 });
  }

  let sheet: Awaited<ReturnType<typeof readSheet>>;
  try {
    sheet = await readSheet(await file.arrayBuffer());
  } catch {
    return NextResponse.json({ error: "This file couldn't be opened as a spreadsheet. Save it as .xlsx and try again." }, { status: 400 });
  }
  if (sheet.tabs.length === 0) {
    return NextResponse.json(
      { error: "This doesn't look like the content sheet: none of its tabs is called Films, Projects, Talks, Research, Courses or Testimonials. Download the template and fill that in." },
      { status: 400 }
    );
  }

  await connectDB();
  const result: CheckedSheet = { tabs: [], ignored: sheet.ignored };
  const images: { url: string; row: CheckedSheetRow }[] = [];

  for (const { tab, rows, error } of sheet.tabs) {
    const existing = await existingItems(tab.collection);
    const seen = new Map<string, number>();
    const checked: CheckedSheetRow[] = rows.map(({ row, raw }) => {
      const { data, errors, warnings, images: urls } = checkRow(tab, raw);
      const out: CheckedSheetRow = { row, raw, label: rowLabel(tab, raw), errors, warnings };
      const key = identity(tab.collection, data);
      if (key && key !== "|") {
        const earlier = seen.get(key);
        if (earlier) errors.push(`Same as row ${earlier} above. Keep one of them.`);
        else seen.set(key, row);
        const match = existing.get(key);
        if (match) out.existing = match;
      }
      for (const url of urls) images.push({ url, row: out });
      return out;
    });
    result.tabs.push({ collection: tab.collection, name: tab.name, error, rows: checked });
  }

  // Pictures that don't open are left out on import; say so now.
  const broken = await checkImages(images.map((i) => i.url));
  for (const { url, row } of images) {
    const reason = broken.get(url);
    if (reason) row.warnings.push(`A picture will be left out: ${reason} (${url.length > 70 ? `${url.slice(0, 67)}…` : url}).`);
  }

  return NextResponse.json(result);
}
