import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { getBlogPosts, getPageContent, getSettings } from "@/lib/data";
import InterdisciplinaryView from "./InterdisciplinaryView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Rhythm and Words",
  description: "Tabla and percussion, ideas, and writing in English and Marathi by Prof. Sameer Sahasrabudhe (समीर सहस्रबुद्धे), IIT Gandhinagar.",
};

export default async function InterdisciplinaryPage() {
  const [posts, settings, content] = await Promise.all([getBlogPosts(3), getSettings(), getPageContent("interdisciplinary")]);

  return (
    <SiteShell>
      <InterdisciplinaryView posts={posts} followUrl={settings?.socialLinks?.blog} content={content} />
    </SiteShell>
  );
}
