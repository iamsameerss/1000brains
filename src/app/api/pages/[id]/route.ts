import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import connectDB from "@/lib/mongodb";
import { publicJson } from "@/lib/public-json";
import { auth } from "@/lib/auth";
import Page from "@/models/Page";
import { pageSaveError, pickPageFields } from "@/lib/pages";
import { revalidateSite } from "@/lib/revalidate";

type Params = { params: Promise<{ id: string }> };
const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

// GET /api/pages/[id] — One page with its content (drafts for admins only)
export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return notFound();
    await connectDB();
    const page = await Page.findById(id);
    if (!page || (page.published === false && !(await auth())?.user)) return notFound();
    return await publicJson(page);
  } catch {
    return NextResponse.json({ error: "Failed to fetch page" }, { status: 500 });
  }
}

// PUT /api/pages/[id] — Update a page (admin only)
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    if (!isValidObjectId(id)) return notFound();
    await connectDB();
    const page = await Page.findByIdAndUpdate(id, pickPageFields(await request.json()), {
      new: true,
      runValidators: true,
    });
    if (!page) return notFound();
    revalidateSite();
    return NextResponse.json(page);
  } catch (error) {
    const { message, status } = pageSaveError(error);
    return NextResponse.json({ error: message }, { status });
  }
}

// DELETE /api/pages/[id] — Delete a page (admin only)
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    if (!isValidObjectId(id)) return notFound();
    await connectDB();
    const page = await Page.findByIdAndDelete(id);
    if (!page) return notFound();
    revalidateSite();
    return NextResponse.json({ message: "Deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete page" }, { status: 500 });
  }
}
