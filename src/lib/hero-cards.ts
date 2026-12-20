/**
 * The home hero's pile of prints: one card per trait, showing the top piece of
 * that trait's own work, so the print on top always matches the trait the
 * hero is naming. A trait with a picture (a film still, a project photo, a
 * blog cover) gets a photo; one without (papers, talks, courses, or a trait
 * with no work yet) gets a card drawn in text instead. Pure: the home page
 * passes in what it has already loaded.
 */
import type { ICourse, IFilm, IProject, IResearch, ITalk, ITrait, Serialized } from "@/types";
import type { BlogPostSummary } from "@/lib/data";
import { itemPath } from "@/lib/items";
import { plainText } from "@/lib/text";
import { youTubeThumbnail } from "@/lib/video";
import { tabForCategory } from "@/app/visual-narrative/tabs";

export interface HeroCard {
  /** The trait this card stands for, as the hero shows it. */
  trait: string;
  /** Where the trait's name leads: its section of the site. */
  traitHref: string;
  title: string;
  href: string;
  /** The stamp in the corner, e.g. "Film" or "Paper". */
  stamp: string;
  /** "photo" shows `image`; the rest are drawn in text. */
  variant: "photo" | "paper" | "ticket" | "course" | "note";
  image?: string;
  /** A film or video: the photo gets a play button. */
  play?: boolean;
  /** Small line above the text card's body, e.g. the journal or the event. */
  eyebrow?: string;
  /** The text card's body lines. */
  lines?: string[];
  /** A Lucide icon name for the note card. */
  icon?: string;
}

export interface HeroSources {
  films: Serialized<IFilm>[];
  projects: Serialized<IProject>[];
  courses: Serialized<ICourse>[];
  research: Serialized<IResearch>[];
  talks: Serialized<ITalk>[];
  posts: BlogPostSummary[];
}

type Source = "film" | "3d" | "calligraphy" | "design" | "paper" | "talk" | "course" | "blog" | "note";

/** Which kind of work a trait shows: by its name first (names are what people read), then by where it links. */
function sourceOf(trait: Pick<ITrait, "name" | "targetUrl">): Source {
  const name = trait.name.toLowerCase();
  const url = trait.targetUrl ?? "";
  if (/film/.test(name) || url.includes("/films")) return "film";
  if (/animat|3d/.test(name) || url.includes("/3d")) return "3d";
  if (/callig/.test(name) || url.includes("/calligraphy")) return "calligraphy";
  if (/design/.test(name) || url.includes("/visual-narrative/design")) return "design";
  if (/research|edtech/.test(name) || url.includes("#research")) return "paper";
  if (/speak|talk/.test(name) || url.includes("#talks")) return "talk";
  if (/blog/.test(name) || url.startsWith("/blog")) return "blog";
  if (/professor|teach|mentor/.test(name) || url.startsWith("/global-classroom")) return "course";
  return "note";
}

/** Featured first, then anything with a picture, then whatever comes first. */
function pick<T extends { featured?: boolean }>(items: T[], hasImage: (item: T) => boolean): T | undefined {
  return items.find((i) => i.featured && hasImage(i)) ?? items.find(hasImage) ?? items.find((i) => i.featured) ?? items[0];
}

const filmImage = (f: Serialized<IFilm>) => f.thumbnail || youTubeThumbnail(f.videoUrl) || undefined;
const year = (date?: Date | string) => (date ? String(new Date(date).getUTCFullYear()) : undefined);
const TALK_TYPE: Record<ITalk["type"], string> = { keynote: "Keynote", workshop: "Workshop", panel: "Panel", "guest-lecture": "Guest lecture" };

type Card = Omit<HeroCard, "traitHref">;

function projectCard(trait: string, projects: Serialized<IProject>[], category: IProject["category"], stamp: string): Card | undefined {
  const project = pick(projects.filter((p) => p.category === category), (p) => !!p.images?.[0]);
  if (!project) return undefined;
  const tab = tabForCategory(category);
  const href = project.slug ? `/visual-narrative/${tab}/${project.slug}` : `/visual-narrative/${tab}`;
  if (project.images?.[0]) return { trait, title: project.title, href, stamp, variant: "photo", image: project.images[0] };
  return { trait, title: project.title, href, stamp, variant: "note", icon: "Palette", lines: [plainText(project.description, 150)].filter(Boolean) };
}

function cardFor(trait: Pick<ITrait, "name" | "description" | "icon" | "targetUrl">, s: HeroSources): Card | undefined {
  const name = trait.name;
  switch (sourceOf(trait)) {
    case "film": {
      const film = pick(s.films, (f) => !!filmImage(f));
      if (!film) return undefined;
      const href = film.slug ? `/visual-narrative/films/${film.slug}` : "/visual-narrative/films";
      const image = filmImage(film);
      return image
        ? { trait: name, title: film.title, href, stamp: "Film", variant: "photo", image, play: !!film.videoUrl }
        : { trait: name, title: film.title, href, stamp: "Film", variant: "note", icon: "Film", lines: [film.subtitle || plainText(film.description, 150)].filter(Boolean) };
    }
    case "3d":
      return projectCard(name, s.projects, "3d-visualization", "3D");
    case "calligraphy":
      return projectCard(name, s.projects, "calligraphy", "Calligraphy");
    case "design":
      return projectCard(name, s.projects, "design", "Design");
    case "paper": {
      const paper = s.research.find((r) => r.status === "published") ?? s.research[0];
      if (!paper) return undefined;
      const authors = paper.authors?.length ? `${paper.authors.slice(0, 3).join(", ")}${paper.authors.length > 3 ? " et al." : ""}` : undefined;
      return {
        trait: name,
        title: paper.title,
        href: itemPath.paper(paper.slug) ?? "/edtech-lab#research",
        stamp: "Paper",
        variant: "paper",
        eyebrow: [paper.journal, paper.year].filter(Boolean).join(" · "),
        lines: [authors].filter((l): l is string => !!l),
      };
    }
    case "talk": {
      const talk = s.talks.find((t) => t.featured) ?? s.talks[0];
      if (!talk) return undefined;
      const href = itemPath.talk(talk.slug) ?? "/interdisciplinary#talks";
      const still = youTubeThumbnail(talk.videoUrl);
      if (still) return { trait: name, title: talk.title, href, stamp: "Talk", variant: "photo", image: still, play: true };
      return {
        trait: name,
        title: talk.title,
        href,
        stamp: "Talk",
        variant: "ticket",
        eyebrow: TALK_TYPE[talk.type] ?? "Talk",
        lines: [talk.event, [talk.venue, year(talk.date)].filter(Boolean).join(" · ")].filter(Boolean),
      };
    }
    case "course": {
      const course = s.courses.find((c) => c.featured) ?? [...s.courses].sort((a, b) => (b.enrollments ?? 0) - (a.enrollments ?? 0))[0];
      if (!course) return undefined;
      const href = itemPath.course(course.slug) ?? "/global-classroom";
      if (course.thumbnail) return { trait: name, title: course.title, href, stamp: "Course", variant: "photo", image: course.thumbnail };
      return {
        trait: name,
        title: course.title,
        href,
        stamp: "Course",
        variant: "course",
        eyebrow: course.platform === "other" ? "MOOC" : course.platform,
        lines: [plainText(course.description, 130), course.enrollments ? `${course.enrollments.toLocaleString("en-IN")} learners` : ""].filter(Boolean),
      };
    }
    case "blog": {
      const post = s.posts.find((p) => p.coverImage) ?? s.posts[0];
      if (!post) return undefined;
      return post.coverImage
        ? { trait: name, title: post.title, href: post.url, stamp: "Blog", variant: "photo", image: post.coverImage }
        : { trait: name, title: post.title, href: post.url, stamp: "Blog", variant: "note", icon: "PenTool", lines: [post.excerpt] };
    }
    case "note":
      return undefined;
  }
}

/**
 * One card per trait, in the traits' order. A trait whose kind of work has
 * nothing to show yet still gets a card: its own name and description,
 * linking to its part of the site.
 */
export function heroCards(traits: Pick<ITrait, "name" | "description" | "icon" | "targetUrl">[], sources: HeroSources): HeroCard[] {
  return traits.map((trait) => {
    const card = cardFor(trait, sources) ?? {
      trait: trait.name,
      title: trait.name,
      href: trait.targetUrl || "/",
      stamp: "Trait",
      variant: "note" as const,
      icon: trait.icon,
      lines: [plainText(trait.description, 150)].filter(Boolean),
    };
    return { ...card, traitHref: trait.targetUrl || card.href };
  });
}
