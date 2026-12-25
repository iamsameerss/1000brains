import { NextRequest, NextResponse } from "next/server";
import { saveErrorResponse } from "@/lib/api-errors";
import connectDB from "@/lib/mongodb";
import { publicJson } from "@/lib/public-json";
import Testimonial from "@/models/Testimonial";
import { auth } from "@/lib/auth";
import { PUBLISHED } from "@/lib/drafts";
import { revalidateSite } from "@/lib/revalidate";

export async function GET() {
  try {
    // Admins also see drafts; the public only sees published items.
    const session = await auth();
    await connectDB();
    const testimonials = await Testimonial.find(session?.user ? {} : PUBLISHED).sort({ createdAt: -1 });
    return await publicJson(testimonials);
  } catch {
    return NextResponse.json({ error: "Failed to fetch testimonials" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    await connectDB();
    const body = await request.json();
    const testimonial = await Testimonial.create(body);
    revalidateSite();
    return NextResponse.json(testimonial, { status: 201 });
  } catch (error) {
    return saveErrorResponse(error, "Failed to create testimonial");
  }
}
