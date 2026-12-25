import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { publicJson } from "@/lib/public-json";
import { auth } from "@/lib/auth";
import Page from "@/models/Page";
import { PUBLISHED } from "@/lib/drafts";
import { pageSaveError, pickPageFields, slugify } from "@/lib/pages";
import { revalidateSite } from "@/lib/revalidate";

// GET /api/pages — Pages without their content (admins also see drafts)
export async function GET() {
  try {
    const session = await auth();
    await connectDB();
    const pages = await Page.find(session?.user ? {} : PUBLISHED)
      .select("-content")
      .sort({ updatedAt: -1 });
    return await publicJson(pages);
  } catch {
    return NextResponse.json({ error: "Failed to fetch pages" }, { status: 500 });
  }
}

// POST /api/pages — Create a page (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const fields = pickPageFields(await request.json());
    if (!fields.slug && typeof fields.title === "string") fields.slug = slugify(fields.title);
    await connectDB();
    const page = await Page.create(fields);
    revalidateSite();
    return NextResponse.json(page, { status: 201 });
  } catch (error) {
    const { message, status } = pageSaveError(error);
    return NextResponse.json({ error: message }, { status });
  }
}
