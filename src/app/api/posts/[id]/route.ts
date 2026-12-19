import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import Post from "@/models/Post";
import { saveErrorResponse } from "@/lib/api-errors";
import { pickPostFields } from "@/lib/posts";
import { revalidateSite } from "@/lib/revalidate";

type Params = { params: Promise<{ id: string }> };
const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

// GET /api/posts/[id] — One post with its content (drafts for admins only)
export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return notFound();
    await connectDB();
    const post = await Post.findById(id);
    if (!post || (post.published === false && !(await auth())?.user)) return notFound();
    return NextResponse.json(post);
  } catch {
    return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 });
  }
}

// PUT /api/posts/[id] — Update a post (admin only)
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    if (!isValidObjectId(id)) return notFound();
    await connectDB();
    const post = await Post.findById(id);
    if (!post) return notFound();
    // Load, change and save, so the model's hooks fill a cleared address or summary.
    const { fields, clearSlug } = pickPostFields(await request.json());
    post.set(fields);
    if (clearSlug) post.set("slug", undefined);
    await post.save();
    revalidateSite();
    return NextResponse.json(post);
  } catch (error) {
    return saveErrorResponse(error, "Failed to update post");
  }
}

// DELETE /api/posts/[id] — Delete a post (admin only)
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    if (!isValidObjectId(id)) return notFound();
    await connectDB();
    const post = await Post.findByIdAndDelete(id);
    if (!post) return notFound();
    revalidateSite();
    return NextResponse.json({ message: "Deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}
