import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import NavigationItem from "@/models/NavigationItem";
import { auth } from "@/lib/auth";
import { revalidateSite } from "@/lib/revalidate";
import { pickNavFields } from "@/lib/navigation";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();
    const navItem = await NavigationItem.findById(id);
    if (!navItem) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(navItem);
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
    const fields = pickNavFields(await request.json().catch(() => null), true);
    if (typeof fields === "string") return NextResponse.json({ error: fields }, { status: 400 });
    const navItem = await NavigationItem.findByIdAndUpdate(id, fields, { new: true, runValidators: true });
    if (!navItem) return NextResponse.json({ error: "Not found" }, { status: 404 });
    revalidateSite();
    return NextResponse.json(navItem);
  } catch {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    await connectDB();
    const navItem = await NavigationItem.findByIdAndDelete(id);
    if (!navItem) return NextResponse.json({ error: "Not found" }, { status: 404 });
    revalidateSite();
    return NextResponse.json({ message: "Deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
