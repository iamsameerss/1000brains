import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { publicJson } from "@/lib/public-json";
import { auth } from "@/lib/auth";
import PageContent from "@/models/PageContent";
import { getPageDef, pickBlocks, resolveBlocks } from "@/lib/page-content";
import { sanitizeRichText } from "@/lib/sanitize";
import { revalidateSite } from "@/lib/revalidate";

type Params = { params: Promise<{ page: string }> };

// GET /api/page-content/[page] — The page's text blocks, edits merged over the starting wording
export async function GET(request: NextRequest, { params }: Params) {
  const { page } = await params;
  if (!getPageDef(page)) return NextResponse.json({ error: "Unknown page" }, { status: 404 });
  try {
    await connectDB();
    const doc = await PageContent.findOne({ page }).lean<{ blocks?: Record<string, object> }>();
    return await publicJson({ page, blocks: resolveBlocks(page, doc?.blocks) });
  } catch {
    return NextResponse.json({ error: "Failed to load page text" }, { status: 500 });
  }
}

// PUT /api/page-content/[page] — Save the page's text blocks (admin only)
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { page } = await params;
    if (!getPageDef(page)) return NextResponse.json({ error: "Unknown page" }, { status: 404 });

    const body = await request.json();
    const blocks = pickBlocks(page, body?.blocks, sanitizeRichText);
    if (!blocks) return NextResponse.json({ error: "Invalid page text" }, { status: 400 });

    await connectDB();
    await PageContent.findOneAndUpdate({ page }, { page, blocks }, { upsert: true, new: true });
    revalidateSite();
    return NextResponse.json({ page, blocks: resolveBlocks(page, blocks) });
  } catch {
    return NextResponse.json({ error: "Failed to save page text" }, { status: 500 });
  }
}
