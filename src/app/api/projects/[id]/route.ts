import { NextRequest, NextResponse } from "next/server";
import { saveErrorResponse } from "@/lib/api-errors";
import connectDB from "@/lib/mongodb";
import { publicJson } from "@/lib/public-json";
import Project from "@/models/Project";
import { auth } from "@/lib/auth";
import { revalidateSite } from "@/lib/revalidate";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();
    const project = await Project.findById(id);
    // Drafts are only visible to admins.
    if (!project || (project.published === false && !(await auth())?.user)) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return await publicJson(project);
  } catch {
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    await connectDB();
    const body = await request.json();
    const project = await Project.findByIdAndUpdate(id, body, { new: true, runValidators: true });
    if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
    revalidateSite();
    return NextResponse.json(project);
  } catch (error) {
    return saveErrorResponse(error, "Failed to update");
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    await connectDB();
    const project = await Project.findByIdAndDelete(id);
    if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
    revalidateSite();
    return NextResponse.json({ message: "Deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
