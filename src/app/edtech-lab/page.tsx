import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { getPageContent, getResearch, getSettings } from "@/lib/data";
import EdtechLabView from "./EdtechLabView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Research",
  description: "Educational technology research, papers, learner-centric MOOC design and PhD scholars of Prof. Sameer Sahasrabudhe (समीर सहस्रबुद्धे), IIT Gandhinagar.",
};

export default async function EdtechLabPage() {
  const [research, content, settings, about] = await Promise.all([getResearch(), getPageContent("edtech-lab"), getSettings(), getPageContent("about")]);

  return (
    <SiteShell>
      <EdtechLabView research={research} scholars={settings?.phdScholars ?? []} scholarsHeading={about.scholars} content={content} />
    </SiteShell>
  );
}
