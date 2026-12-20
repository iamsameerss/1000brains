import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { buildContentTemplate } from "@/lib/content-sheet-template";

// GET /api/admin/import/template — the blank content spreadsheet (admin only)
export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const file = await buildContentTemplate();
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="1000brains-content-sheet.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
