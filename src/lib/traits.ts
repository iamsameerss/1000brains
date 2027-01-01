/**
 * Where each trait on the home page wheel leads: the section of its
 * category page that shows that work. Used for the seed data and for the
 * built-in traits shown before any are saved.
 */
export const TRAIT_TARGETS: Record<string, string> = {
  Designer: "/visual-narrative/design",
  "Film-maker": "/visual-narrative/films",
  Animator: "/visual-narrative/3d",
  "EdTech Researcher": "/edtech-lab#research",
  Professor: "/global-classroom",
  Blogger: "/blog",
  Speaker: "/global-classroom#talks",
  Percussionist: "/interdisciplinary#percussion",
  Ideator: "/interdisciplinary#ideation",
  Calligrapher: "/visual-narrative/calligraphy",
};

const PAGE_TITLES: [prefix: string, title: string][] = [
  ["/visual-narrative/films", "the Films Archive"],
  ["/visual-narrative/design", "Design & Animation"],
  ["/visual-narrative/3d", "3D Visualization"],
  ["/visual-narrative/calligraphy", "Calligraphy"],
  ["/visual-narrative", "Visual Narrative & Design"],
  ["/edtech-lab#research", "the Research"],
  ["/edtech-lab", "EdTech & Pedagogy Lab"],
  ["/blog", "the Journal"],
  ["/global-classroom#talks", "the Talks"],
  ["/global-classroom", "The Global Classroom"],
  ["/interdisciplinary#percussion", "Rhythm & Percussion"],
  ["/interdisciplinary#ideation", "Ideation & Intersections"],
  ["/interdisciplinary", "Rhythm and Words"],
  ["/about", "About & Connect"],
];

/** A readable name for a trait's link, e.g. "Explore the Films Archive". */
export function targetPageTitle(url?: string): string {
  if (!url || url === "/") return "Home";
  return PAGE_TITLES.find(([prefix]) => url === prefix || url.startsWith(`${prefix}/`) || url.startsWith(`${prefix}#`))?.[1] ?? "Section";
}
