import type { Metadata } from "next";
import { renderVisualNarrative } from "./render";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Visual Narrative",
  description: "Films, design, 3D visualization and calligraphy by Prof. Sameer Sahasrabudhe.",
};

export default function VisualNarrativePage() {
  return renderVisualNarrative("films");
}
