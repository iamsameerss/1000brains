import SiteShell from "@/components/layout/SiteShell";
import HeroSection from "@/components/home/HeroSection";
import TraitsWheel from "@/components/home/TraitsWheel";
import ImpactCounter from "@/components/home/ImpactCounter";
import PortfolioCards from "@/components/home/PortfolioCards";
import ConnectBand from "@/components/home/ConnectBand";
import { getPageContent, getSettings, getTraits } from "@/lib/data";
import { plainText } from "@/lib/text";

// Re-render at most every 5 minutes; admin edits revalidate immediately.
export const revalidate = 300;

export default async function Home() {
  const [traits, settings, content] = await Promise.all([getTraits(), getSettings(), getPageContent("home")]);

  // Plain-text versions for the places that show a short line, not the rich text.
  const homeTraits = traits.map((t) => ({ ...t, summary: plainText(t.description, 240) }));
  const lead = plainText(settings?.bio, 190) || settings?.tagline || "10 traits, 1 digital identity";

  return (
    <SiteShell>
      <main className="flex-1">
        <HeroSection traits={traits} settings={settings} lead={lead} />
        <TraitsWheel traits={homeTraits} heading={content.traits} />
        <PortfolioCards block={content.portfolio} />
        <ImpactCounter stats={settings?.stats} heading={content.impact} />
        <ConnectBand email={settings?.socialLinks?.email || "sameerss@iitgn.ac.in"} />
      </main>
    </SiteShell>
  );
}
