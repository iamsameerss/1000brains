import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { getPageContent, getTalks } from "@/lib/data";
import InterdisciplinaryView from "./InterdisciplinaryView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Interdisciplinary",
  description: "Talks, workshops, percussion and ideation by Prof. Sameer Sahasrabudhe.",
};

export default async function InterdisciplinaryPage() {
  const [talks, content] = await Promise.all([getTalks(), getPageContent("interdisciplinary")]);

  return (
    <SiteShell>
      <InterdisciplinaryView talks={talks} content={content} />
    </SiteShell>
  );
}
