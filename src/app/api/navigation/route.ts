import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import NavigationItem from "@/models/NavigationItem";
import { auth } from "@/lib/auth";
import { revalidateSite } from "@/lib/revalidate";
import { pickNavFields } from "@/lib/navigation";

export async function GET() {
  try {
    await connectDB();
    const navItems = await NavigationItem.find().sort({ order: 1 });
    return NextResponse.json(navItems);
  } catch {
    return NextResponse.json({ error: "Failed to fetch navigation items" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    await connectDB();
    const fields = pickNavFields(await request.json().catch(() => null), false);
    if (typeof fields === "string") return NextResponse.json({ error: fields }, { status: 400 });
    const navItem = await NavigationItem.create(fields);
    revalidateSite();
    return NextResponse.json(navItem, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create navigation item" }, { status: 500 });
  }
}
