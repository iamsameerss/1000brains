import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { renderVisualNarrative } from "../render";
import { VISUAL_TABS, findVisualTab } from "../tabs";

export const revalidate = 300;
export const dynamicParams = false;

type Props = { params: Promise<{ tab: string }> };

export function generateStaticParams() {
  return VISUAL_TABS.map((tab) => ({ tab: tab.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tab = findVisualTab((await params).tab);
  return tab
    ? { title: `${tab.label} · Visual Narrative`, description: `${tab.label} by Prof. Sameer Sahasrabudhe (समीर सहस्रबुद्धे), IIT Gandhinagar.` }
    : {};
}

export default async function VisualNarrativeTabPage({ params }: Props) {
  const tab = findVisualTab((await params).tab);
  if (!tab) notFound();
  return renderVisualNarrative(tab.id);
}
