import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { getPageContent, getResearch } from "@/lib/data";
import EdtechLabView from "./EdtechLabView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "EdTech Lab",
  description: "Educational technology research, papers and learner-centric MOOC design by Prof. Sameer Sahasrabudhe (समीर सहस्रबुद्धे), IIT Gandhinagar.",
};

export default async function EdtechLabPage() {
  const [research, content] = await Promise.all([getResearch(), getPageContent("edtech-lab")]);

  return (
    <SiteShell>
      <EdtechLabView research={research} content={content} />
    </SiteShell>
  );
}
