import type { MetadataRoute } from "next";
import { getCourses, getFilms, getPageSlugs, getProjects, getResearch, getTalks } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";
import { itemPath } from "@/lib/items";
import { tabForCategory, VISUAL_TABS } from "@/app/visual-narrative/tabs";

// Every public page, for search engines. Rebuilt with the pages, so new
// items appear within the same five minutes.
export const revalidate = 300;

type Entry = MetadataRoute.Sitemap[number];
/** When an item was last edited (the database keeps it, though the types don't list it). */
const changed = (item: object) => {
  const at = (item as { updatedAt?: unknown }).updatedAt;
  return at ? new Date(String(at)) : undefined;
};

export default async function sitemap(): Promise<Entry[]> {
  const [films, projects, papers, talks, courses, pages] = await Promise.all([
    getFilms(),
    getProjects(),
    getResearch(),
    getTalks(),
    getCourses(),
    getPageSlugs(),
  ]);

  const page = (path: string, priority: number, changeFrequency: Entry["changeFrequency"] = "monthly", lastModified?: Date): Entry => ({
    url: absoluteUrl(path),
    priority,
    changeFrequency,
    ...(lastModified ? { lastModified } : {}),
  });
  const item = (path: string | undefined, it: object) => (path ? [page(path, 0.6, "yearly", changed(it))] : []);

  return [
    page("/", 1, "weekly"),
    page("/about", 0.9),
    page("/visual-narrative", 0.8),
    ...VISUAL_TABS.map((tab) => page(`/visual-narrative/${tab.id}`, 0.7)),
    page("/edtech-lab", 0.8),
    page("/global-classroom", 0.8),
    page("/interdisciplinary", 0.8),
    page("/blog", 0.7, "weekly"),
    ...films.flatMap((f) => item(f.slug && `/visual-narrative/films/${f.slug}`, f)),
    ...projects.flatMap((p) => item(p.slug && `/visual-narrative/${tabForCategory(p.category)}/${p.slug}`, p)),
    ...papers.flatMap((p) => item(itemPath.paper(p.slug), p)),
    ...talks.flatMap((t) => item(itemPath.talk(t.slug), t)),
    ...courses.flatMap((c) => item(itemPath.course(c.slug), c)),
    ...pages.map((slug) => page(`/pages/${slug}`, 0.5)),
  ];
}
