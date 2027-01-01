import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { getCourses, getPageContent, getSettings, getTalks, getTestimonials } from "@/lib/data";
import GlobalClassroomView from "./GlobalClassroomView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Teach: courses, talks and workshops",
  description: "Courses on NPTEL and SWAYAM, talks with slides, workshops and students' work by Prof. Sameer Sahasrabudhe (समीर सहस्रबुद्धे), IIT Gandhinagar.",
};

export default async function GlobalClassroomPage() {
  const [courses, testimonials, content, settings, talks, rhythm, lab, about] = await Promise.all([
    getCourses(),
    getTestimonials(),
    getPageContent("global-classroom"),
    getSettings(),
    getTalks(),
    // The text of the sections that moved here is still saved with their old pages.
    getPageContent("interdisciplinary"),
    getPageContent("edtech-lab"),
    getPageContent("about"),
  ]);

  return (
    <SiteShell>
      <GlobalClassroomView
        courses={courses}
        testimonials={testimonials}
        content={content}
        settings={settings}
        talks={talks}
        talksHeading={rhythm.talks}
        archive={rhythm.archive}
        workshops={lab.workshops}
        studentProjects={about.projects}
      />
    </SiteShell>
  );
}
