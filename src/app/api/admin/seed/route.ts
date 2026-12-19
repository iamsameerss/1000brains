import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import Trait from "@/models/Trait";
import NavigationItem from "@/models/NavigationItem";
import { revalidateSite } from "@/lib/revalidate";

/**
 * Seeds only the site's structure: navigation and the 10 traits.
 *
 * Content collections (films, projects, courses, research, testimonials,
 * talks) are deliberately not seeded. While one is empty, its public page
 * shows the built-in content from its view component, and real items are
 * added from the admin dashboard. Seeding sample items would publish them
 * on the live site under the professor's name.
 */
const DEFAULT_NAV = [
  { label: "Home", href: "/", order: 0, active: true },
  { label: "Visual Narrative", href: "/visual-narrative", order: 1, active: true },
  { label: "EdTech Lab", href: "/edtech-lab", order: 2, active: true },
  { label: "Global Classroom", href: "/global-classroom", order: 3, active: true },
  { label: "Interdisciplinary", href: "/interdisciplinary", order: 4, active: true },
  { label: "About", href: "/about", order: 5, active: true },
];

const DEFAULT_TRAITS = [
  { name: "Designer", description: "Visual/spatial design, BFA background", icon: "Palette", targetUrl: "/visual-narrative", order: 0 },
  { name: "Film-maker", description: "Award-nominated documentary & educational films", icon: "Film", targetUrl: "/visual-narrative", order: 1 },
  { name: "Animator", description: "3D visualization, ZICA-trained", icon: "Box", targetUrl: "/visual-narrative", order: 2 },
  { name: "EdTech Researcher", description: "ICSSR-funded research, augmented podcasts", icon: "FlaskConical", targetUrl: "/edtech-lab", order: 3 },
  { name: "Professor", description: "Professor of Practice in Design at IIT Gandhinagar", icon: "GraduationCap", targetUrl: "/about", order: 4 },
  { name: "Blogger", description: "1000 Brains blog — 176,181+ total visits", icon: "PenTool", targetUrl: "/global-classroom", order: 5 },
  { name: "Speaker", description: "Design thinking keynotes & workshops", icon: "Mic", targetUrl: "/interdisciplinary", order: 6 },
  { name: "Percussionist", description: "Rhythmic patterns intersecting design", icon: "Music", targetUrl: "/interdisciplinary", order: 7 },
  { name: "Ideator", description: "Creative chaos and concept ideation", icon: "Lightbulb", targetUrl: "/interdisciplinary", order: 8 },
  { name: "Calligrapher", description: "Fine arts & lettering", icon: "Brush", targetUrl: "/visual-narrative", order: 9 },
];

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    let seededNav = false;
    let seededTraits = false;

    if ((await NavigationItem.countDocuments()) === 0) {
      await NavigationItem.create(DEFAULT_NAV);
      seededNav = true;
    }

    if ((await Trait.countDocuments()) === 0) {
      await Trait.create(DEFAULT_TRAITS);
      seededTraits = true;
    }

    revalidateSite();
    return NextResponse.json({
      message: "Seeding complete!",
      status: {
        navigation: { seeded: seededNav, count: await NavigationItem.countDocuments() },
        traits: { seeded: seededTraits, count: await Trait.countDocuments() },
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Seeding failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
