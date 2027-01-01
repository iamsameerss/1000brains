import type { Metadata } from "next";
import { renderVisualNarrative } from "./render";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Create: films, design and animation",
  description: "Films, design and animation, 3D visualization and calligraphy by Prof. Sameer Sahasrabudhe (समीर सहस्रबुद्धे), film-maker, animator and designer at IIT Gandhinagar.",
};

export default function VisualNarrativePage() {
  return renderVisualNarrative("films");
}
