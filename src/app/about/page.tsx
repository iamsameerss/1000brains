import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { getPageContent, getSettings } from "@/lib/data";
import AboutView from "./AboutView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "About",
  description: "Biography, milestones, PhD scholars and contact details for Prof. Sameer Sahasrabudhe.",
};

export default async function AboutPage() {
  const [settings, content] = await Promise.all([getSettings(), getPageContent("about")]);

  return (
    <SiteShell>
      <AboutView settings={settings} content={content} />
    </SiteShell>
  );
}
