import SiteShell from "@/components/layout/SiteShell";
import HeroSection from "@/components/home/HeroSection";
import TraitsWheel from "@/components/home/TraitsWheel";
import ImpactCounter from "@/components/home/ImpactCounter";
import PortfolioCards from "@/components/home/PortfolioCards";
import ConnectBand from "@/components/home/ConnectBand";
import WorkWall from "@/components/home/WorkWall";
import { InkCursor } from "@/components/studio/InkCursor";
import { getWorkPieces, interleave, traitImages } from "@/lib/studio";
import { getPageContent, getSettings, getTraits } from "@/lib/data";
import { plainText } from "@/lib/text";

// Re-render at most every 5 minutes; admin edits revalidate immediately.
export const revalidate = 300;

export default async function Home() {
  const [traits, settings, content, work] = await Promise.all([
    getTraits(),
    getSettings(),
    getPageContent("home"),
    getWorkPieces(),
  ]);

  // Real work for the cube, the wall and the film strip.
  const mix = interleave(work, 12);
  const cube = interleave(work, 6).map((p) => ({ image: p.image, label: p.kind }));
  const images = traitImages(traits.map((t) => t.name), work);

  // Plain-text versions for the places that show a short line, not the rich text.
  const homeTraits = traits.map((t) => ({ ...t, summary: plainText(t.description, 240), image: images[t.name] }));
  const lead = plainText(settings?.bio, 190) || settings?.tagline || "10 traits, 1 digital identity";

  return (
    <SiteShell>
      <main className="flex-1">
        <InkCursor />
        <HeroSection traits={traits} settings={settings} lead={lead} cube={cube} />
        <WorkWall pieces={mix} />
        <TraitsWheel traits={homeTraits} heading={content.traits} />
        <PortfolioCards block={content.portfolio} />
        <ImpactCounter stats={settings?.stats} heading={content.impact} />
        <ConnectBand email={settings?.socialLinks?.email || "sameerss@iitgn.ac.in"} />
      </main>
    </SiteShell>
  );
}
