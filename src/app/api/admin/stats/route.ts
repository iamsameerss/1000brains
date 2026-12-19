import { NextResponse } from "next/server";
import type { Model } from "mongoose";
import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import Film from "@/models/Film";
import Project from "@/models/Project";
import Course from "@/models/Course";
import Research from "@/models/Research";
import Testimonial from "@/models/Testimonial";
import Talk from "@/models/Talk";
import Page from "@/models/Page";
import Contact from "@/models/Contact";

const COLLECTIONS: Record<string, Model<unknown>> = {
  films: Film as unknown as Model<unknown>,
  projects: Project as unknown as Model<unknown>,
  courses: Course as unknown as Model<unknown>,
  research: Research as unknown as Model<unknown>,
  testimonials: Testimonial as unknown as Model<unknown>,
  talks: Talk as unknown as Model<unknown>,
  pages: Page as unknown as Model<unknown>,
};

// GET /api/admin/stats — Item and draft counts for the dashboard (admin only)
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    await connectDB();

    const entries = await Promise.all(
      Object.entries(COLLECTIONS).map(async ([key, model]) => {
        const [total, drafts] = await Promise.all([
          model.countDocuments(),
          model.countDocuments({ published: false }),
        ]);
        return [key, { total, drafts }] as const;
      })
    );
    const unreadMessages = await Contact.countDocuments({ read: false });
    return NextResponse.json({ counts: Object.fromEntries(entries), unreadMessages });
  } catch {
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}
