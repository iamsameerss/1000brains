import { NextRequest, NextResponse } from "next/server";
import { saveErrorResponse } from "@/lib/api-errors";
import connectDB from "@/lib/mongodb";
import { publicJson } from "@/lib/public-json";
import Film from "@/models/Film";
import { auth } from "@/lib/auth";
import { PUBLISHED } from "@/lib/drafts";
import { revalidateSite } from "@/lib/revalidate";

// GET /api/films — List all films (public)
export async function GET() {
  try {
    // Admins also see drafts; the public only sees published items.
    const session = await auth();
    await connectDB();
    const films = await Film.find(session?.user ? {} : PUBLISHED).sort({ order: 1, createdAt: -1 });
    return await publicJson(films);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch films" },
      { status: 500 }
    );
  }
}

// POST /api/films — Create film (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();
    const film = await Film.create(body);
    revalidateSite();
    return NextResponse.json(film, { status: 201 });
  } catch (error) {
    return saveErrorResponse(error, "Failed to create film");
  }
}
