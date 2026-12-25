import { NextRequest, NextResponse } from "next/server";
import { saveErrorResponse } from "@/lib/api-errors";
import connectDB from "@/lib/mongodb";
import { publicJson } from "@/lib/public-json";
import SiteSettings from "@/models/SiteSettings";
import { auth } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/site-defaults";
import { revalidateSite } from "@/lib/revalidate";

// GET /api/settings — Get site settings (public; email addresses coded unless signed in)
export async function GET() {
  try {
    await connectDB();
    // Default settings until the admin saves some.
    const settings = (await SiteSettings.findOne()) ?? DEFAULT_SETTINGS;
    return await publicJson(settings);
  } catch {
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// PUT /api/settings — Update site settings (admin only, upsert)
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const body = await request.json();
    const settings = await SiteSettings.findOneAndUpdate(
      {},
      body,
      { new: true, upsert: true, runValidators: true }
    );
    revalidateSite();
    return NextResponse.json(settings);
  } catch (error) {
    return saveErrorResponse(error, "Failed to update settings");
  }
}
