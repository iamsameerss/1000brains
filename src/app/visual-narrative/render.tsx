import SiteShell from "@/components/layout/SiteShell";
import { getFilms, getPageContent, getProjects } from "@/lib/data";
import VisualNarrativeView from "./VisualNarrativeView";
import type { VisualTabId } from "./tabs";

/** The Visual Narrative page with one tab open (/visual-narrative and /visual-narrative/[tab]). */
export async function renderVisualNarrative(activeTab: VisualTabId) {
  const [films, projects, content] = await Promise.all([getFilms(), getProjects(), getPageContent("visual-narrative")]);

  return (
    <SiteShell>
      <VisualNarrativeView films={films} projects={projects} content={content} activeTab={activeTab} />
    </SiteShell>
  );
}
