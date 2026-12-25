import { NextRequest, NextResponse } from "next/server";
import { saveErrorResponse } from "@/lib/api-errors";
import connectDB from "@/lib/mongodb";
import { publicJson } from "@/lib/public-json";
import Film from "@/models/Film";
import { auth } from "@/lib/auth";
import { revalidateSite } from "@/lib/revalidate";

// GET /api/films/[id] — Get single film
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectDB();
    const film = await Film.findById(id);
    // Drafts are only visible to admins.
    if (!film || (film.published === false && !(await auth())?.user)) {
      return NextResponse.json({ error: "Film not found" }, { status: 404 });
    }
    return await publicJson(film);
  } catch {
    return NextResponse.json({ error: "Failed to fetch film" }, { status: 500 });
  }
}

// PUT /api/films/[id] — Update film (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const body = await request.json();
    const film = await Film.findByIdAndUpdate(id, body, { new: true, runValidators: true });
    if (!film) {
      return NextResponse.json({ error: "Film not found" }, { status: 404 });
    }
    revalidateSite();
    return NextResponse.json(film);
  } catch (error) {
    return saveErrorResponse(error, "Failed to update film");
  }
}

// DELETE /api/films/[id] — Delete film (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const film = await Film.findByIdAndDelete(id);
    if (!film) {
      return NextResponse.json({ error: "Film not found" }, { status: 404 });
    }
    revalidateSite();
    return NextResponse.json({ message: "Film deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete film" }, { status: 500 });
  }
}
