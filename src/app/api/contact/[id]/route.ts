import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import Contact from "@/models/Contact";

type Params = { params: Promise<{ id: string }> };

// PATCH /api/contact/[id] — Mark a message read or unread (admin only)
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const body = await request.json();
    if (typeof body?.read !== "boolean") {
      return NextResponse.json({ error: "`read` must be true or false" }, { status: 400 });
    }

    await connectDB();
    const message = await Contact.findByIdAndUpdate(id, { read: body.read }, { new: true });
    if (!message) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(message);
  } catch {
    return NextResponse.json({ error: "Failed to update message" }, { status: 500 });
  }
}

// DELETE /api/contact/[id] — Delete a message (admin only)
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await connectDB();
    const message = await Contact.findByIdAndDelete(id);
    if (!message) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ message: "Deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete message" }, { status: 500 });
  }
}
