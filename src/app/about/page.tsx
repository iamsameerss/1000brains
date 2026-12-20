import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { getPageContent, getSettings } from "@/lib/data";
import AboutView from "./AboutView";
import { JsonLd } from "@/components/seo/JsonLd";
import { profilePage, siteGraph } from "@/lib/site";
import { plainText } from "@/lib/text";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "About",
  description:
    "About Prof. Sameer Sahasrabudhe (समीर सहस्रबुद्धे), Professor of Practice at IIT Gandhinagar: biography, milestones, recognitions, PhD scholars and how to get in touch.",
};

export default async function AboutPage() {
  const [settings, content] = await Promise.all([getSettings(), getPageContent("about")]);

  const bio = plainText(settings?.bio, 500) || undefined;
  return (
    <SiteShell>
      <JsonLd data={[siteGraph(settings, bio), profilePage("/about", bio)]} />
      <AboutView settings={settings} content={content} />
    </SiteShell>
  );
}
