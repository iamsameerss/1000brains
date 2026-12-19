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
import {
  BUILTIN_COURSES,
  BUILTIN_FILMS,
  BUILTIN_PROJECTS,
  BUILTIN_RESEARCH,
  BUILTIN_TALKS,
  BUILTIN_TESTIMONIALS,
} from "@/lib/builtin-content";
import { revalidateSite } from "@/lib/revalidate";

/** Insert items as drafts, skipping any whose title (or name) already exists. */
async function importDrafts(model: Model<unknown>, items: Record<string, unknown>[], key: "title" | "name") {
  let added = 0;
  for (const item of items) {
    if (await model.exists({ [key]: item[key] })) continue;
    await model.create({ ...item, published: false });
    added++;
  }
  return added;
}

// POST /api/admin/import-builtin — Copy the old built-in demo content into the database as drafts
export async function POST() {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    await connectDB();

    const added = {
      films: await importDrafts(Film as unknown as Model<unknown>, BUILTIN_FILMS, "title"),
      projects: await importDrafts(Project as unknown as Model<unknown>, BUILTIN_PROJECTS, "title"),
      courses: await importDrafts(Course as unknown as Model<unknown>, BUILTIN_COURSES, "title"),
      research: await importDrafts(Research as unknown as Model<unknown>, BUILTIN_RESEARCH, "title"),
      testimonials: await importDrafts(Testimonial as unknown as Model<unknown>, BUILTIN_TESTIMONIALS, "name"),
      talks: await importDrafts(Talk as unknown as Model<unknown>, BUILTIN_TALKS, "title"),
    };

    revalidateSite();
    return NextResponse.json({ added });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Import failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
