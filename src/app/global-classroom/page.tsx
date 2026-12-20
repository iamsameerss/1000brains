import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { getCourses, getPageContent, getSettings, getTestimonials } from "@/lib/data";
import GlobalClassroomView from "./GlobalClassroomView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Global Classroom",
  description: "NPTEL, SWAYAM and other MOOCs taught by Prof. Sameer Sahasrabudhe (समीर सहस्रबुद्धे) of IIT Gandhinagar, with what learners say.",
};

export default async function GlobalClassroomPage() {
  const [courses, testimonials, content, settings] = await Promise.all([
    getCourses(),
    getTestimonials(),
    getPageContent("global-classroom"),
    getSettings(),
  ]);

  return (
    <SiteShell>
      <GlobalClassroomView
        courses={courses}
        testimonials={testimonials}
        content={content}
        settings={settings}
      />
    </SiteShell>
  );
}
