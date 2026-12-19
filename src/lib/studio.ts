import { getCourses, getFilms, getProjects } from "@/lib/data";
import { itemPath } from "@/lib/items";
import { tabForCategory } from "@/app/visual-narrative/tabs";

/** One piece of his work as the home page shows it: an image that links somewhere. */
export interface WorkPiece {
  title: string;
  image: string;
  href: string;
  kind: "Film" | "3D" | "Calligraphy" | "Design" | "Course";
  /** A short extra line, e.g. the year or the platform. */
  note?: string;
}

const KIND = { "3d-visualization": "3D", calligraphy: "Calligraphy", design: "Design" } as const;

/** Every published film, project and course that has an image, grouped by kind. */
export async function getWorkPieces(): Promise<Record<WorkPiece["kind"], WorkPiece[]>> {
  const [films, projects, courses] = await Promise.all([getFilms(), getProjects(), getCourses()]);
  const groups: Record<WorkPiece["kind"], WorkPiece[]> = { Film: [], "3D": [], Calligraphy: [], Design: [], Course: [] };

  for (const f of films) {
    if (!f.thumbnail) continue;
    groups.Film.push({
      title: f.title,
      image: f.thumbnail,
      href: f.slug ? `/visual-narrative/films/${f.slug}` : "/visual-narrative/films",
      kind: "Film",
      note: f.year ? String(f.year) : undefined,
    });
  }
  for (const p of projects) {
    const image = p.images?.[0];
    if (!image) continue;
    const tab = tabForCategory(p.category);
    groups[KIND[p.category]].push({
      title: p.title,
      image,
      href: p.slug ? `/visual-narrative/${tab}/${p.slug}` : `/visual-narrative/${tab}`,
      kind: KIND[p.category],
    });
  }
  for (const c of courses) {
    if (!c.thumbnail) continue;
    groups.Course.push({ title: c.title, image: c.thumbnail, href: itemPath.course(c.slug) ?? "/global-classroom", kind: "Course", note: c.platform });
  }
  return groups;
}

/** Up to `count` pieces, taking one of each kind in turn so the mix stays varied. */
export function interleave(groups: Record<string, WorkPiece[]>, count: number): WorkPiece[] {
  const lists = Object.values(groups).map((list) => [...list]);
  const out: WorkPiece[] = [];
  while (out.length < count && lists.some((l) => l.length)) {
    for (const list of lists) {
      const next = list.shift();
      if (next && out.length < count) out.push(next);
    }
  }
  return out;
}

/** Which kind of work best pictures each trait. */
const TRAIT_KIND: Record<string, WorkPiece["kind"][]> = {
  Designer: ["Design", "Calligraphy"],
  "Film-maker": ["Film"],
  Animator: ["3D", "Film"],
  "EdTech Researcher": ["Course", "Film"],
  Professor: ["Course"],
  Blogger: ["Design", "Film"],
  Speaker: ["Film", "Course"],
  Percussionist: ["Film"],
  Ideator: ["3D", "Design"],
  Calligrapher: ["Calligraphy"],
};

/** An image for each trait name, avoiding repeats where there is enough work. */
export function traitImages(names: string[], groups: Record<WorkPiece["kind"], WorkPiece[]>): Record<string, string | undefined> {
  const used = new Set<string>();
  const all = interleave(groups, 200);
  const out: Record<string, string | undefined> = {};
  for (const name of names) {
    const kinds = TRAIT_KIND[name] ?? [];
    const pool = [...kinds.flatMap((k) => groups[k]), ...all];
    const pick = pool.find((p) => !used.has(p.image)) ?? pool[0];
    if (pick) used.add(pick.image);
    out[name] = pick?.image;
  }
  return out;
}
