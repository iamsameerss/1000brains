import type { IProject } from "@/types";

/** The Visual Narrative tabs, in order. Each one has its own URL: /visual-narrative/<id>. */
export const VISUAL_TABS = [
  { id: "films", label: "Films Archive" },
  { id: "design", label: "Design & Animation", category: "design" },
  { id: "3d", label: "3D Visualization", category: "3d-visualization" },
  { id: "calligraphy", label: "Calligraphy", category: "calligraphy" },
] as const satisfies readonly { id: string; label: string; category?: IProject["category"] }[];

export type VisualTabId = (typeof VISUAL_TABS)[number]["id"];

export const findVisualTab = (id: string) => VISUAL_TABS.find((tab) => tab.id === id);

/** The tab a project is shown under. */
export const tabForCategory = (category: IProject["category"]): VisualTabId =>
  VISUAL_TABS.find((tab) => "category" in tab && tab.category === category)?.id ?? "design";
