import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import Post from "@/models/Post";
import { PUBLISHED } from "@/lib/drafts";
import { saveErrorResponse } from "@/lib/api-errors";
import { pickPostFields } from "@/lib/posts";
import { revalidateSite } from "@/lib/revalidate";

// GET /api/posts — Blog posts without their content, newest first (admins also see drafts)
export async function GET() {
  try {
    const session = await auth();
    await connectDB();
    const posts = await Post.find(session?.user ? {} : PUBLISHED)
      .select("title slug date published coverImage source")
      .sort({ date: -1 })
      .lean();
    return NextResponse.json(posts);
  } catch {
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

// POST /api/posts — Write a post (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { fields } = pickPostFields(await request.json());
    await connectDB();
    const post = await Post.create(fields);
    revalidateSite();
    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    return saveErrorResponse(error, "Failed to create post");
  }
}
