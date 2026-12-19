import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { getBlogPosts, getCourses, getPageContent, getSettings, getTestimonials } from "@/lib/data";
import GlobalClassroomView from "./GlobalClassroomView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Global Classroom",
  description: "MOOCs, learner testimonials and blog posts by Prof. Sameer Sahasrabudhe.",
};

export default async function GlobalClassroomPage() {
  const [courses, testimonials, blogPosts, content, settings] = await Promise.all([
    getCourses(),
    getTestimonials(),
    getBlogPosts(3),
    getPageContent("global-classroom"),
    getSettings(),
  ]);

  return (
    <SiteShell>
      <GlobalClassroomView
        courses={courses}
        testimonials={testimonials}
        blogPosts={blogPosts}
        content={content}
        settings={settings}
      />
    </SiteShell>
  );
}
