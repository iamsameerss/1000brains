import SiteShell from "@/components/layout/SiteShell";
import HeroSection from "@/components/home/HeroSection";
import TraitsWheel from "@/components/home/TraitsWheel";
import ImpactCounter from "@/components/home/ImpactCounter";
import PortfolioCards from "@/components/home/PortfolioCards";
import { LatestPosts } from "@/components/sections/LatestPosts";
import ConnectBand from "@/components/home/ConnectBand";
import WorkWall from "@/components/home/WorkWall";
import { getWorkPieces, interleave, traitImages } from "@/lib/studio";
import { getBlogPosts, getBlogVisits, getCourses, getFilms, getPageContent, getProjects, getResearch, getSettings, getTalks, getTraits } from "@/lib/data";
import { heroCards } from "@/lib/hero-cards";
import { TRAIT_TARGETS } from "@/lib/traits";
import { TRAITS } from "@/types";
import { firstSentences, plainText } from "@/lib/text";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteGraph } from "@/lib/site";

// Re-render at most every 5 minutes; admin edits revalidate immediately.
export const revalidate = 300;

export default async function Home() {
  const [traits, settings, content, work, films, projects, courses, research, talks, posts, blogVisits] = await Promise.all([
    getTraits(),
    getSettings(),
    getPageContent("home"),
    getWorkPieces(),
    getFilms(),
    getProjects(),
    getCourses(),
    getResearch(),
    getTalks(),
    getBlogPosts(4),
    getBlogVisits(),
  ]);

  // Real work for the cube, the wall and the film strip.
  const all = interleave(work, 40);
  const wall = all.slice(0, 12);
  // The hero's pile: one print per trait, each the top piece of that trait's work.
  const heroTraits = traits.length > 0 ? traits : TRAITS.map((t) => ({ ...t, targetUrl: TRAIT_TARGETS[t.name] }));
  const cards = heroCards(heroTraits, { films, projects, courses, research, talks, posts });
  const images = traitImages(traits.map((t) => t.name), work);
  // The Blogger shows the newest post's photo; without one it keeps a piece of work.
  const postPhoto = posts.find((post) => post.coverImage)?.coverImage;
  if (postPhoto) images.Blogger = postPhoto;

  // Plain-text versions for the places that show a short line, not the rich text.
  const homeTraits = traits.map((t) => ({ ...t, summary: plainText(t.description, 240), image: images[t.name] }));
  const lead = firstSentences(plainText(settings?.bio, 1000), 150) || settings?.tagline || "10 traits, 1 digital identity";

  return (
    <SiteShell>
      <JsonLd data={siteGraph(settings, plainText(settings?.bio, 500) || lead)} />
      <main className="flex-1">
        <HeroSection settings={settings} lead={content.intro.subtitle || lead} cards={cards} />
        <PortfolioCards block={content.doors} />
        <WorkWall mix={wall} groups={work} />
        <LatestPosts posts={posts} heading={content.latest} label="Fresh ink" followUrl={settings?.socialLinks?.blog} />
        <TraitsWheel traits={homeTraits} heading={content.traits} />
        <ImpactCounter stats={settings?.stats && { ...settings.stats, blogVisits }} heading={content.impact} />
        <ConnectBand />
      </main>
    </SiteShell>
  );
}
