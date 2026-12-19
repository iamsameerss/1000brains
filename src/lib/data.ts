/**
 * Server-side data access for the public pages.
 *
 * Pages call these directly during server rendering instead of fetching
 * their own /api routes from the browser. Every function is fail-soft: if
 * the database (or WordPress) is unreachable it logs and returns an empty
 * result, and the UI falls back to its built-in demo content, the same as
 * the old client-side fetch error handling.
 *
 * `cache` dedupes calls within one render (e.g. settings is read by the
 * navbar, footer and page content).
 */
import { cache } from "react";
import connectDB from "@/lib/mongodb";
import { DEFAULT_SETTINGS } from "@/lib/site-defaults";
import { PUBLISHED } from "@/lib/drafts";
import { resolveBlocks, type PageBlocks } from "@/lib/page-content";
import Page from "@/models/Page";
import Post from "@/models/Post";
import PageContent from "@/models/PageContent";
import Course from "@/models/Course";
import Film from "@/models/Film";
import NavigationItem from "@/models/NavigationItem";
import Project from "@/models/Project";
import Research from "@/models/Research";
import SiteSettings from "@/models/SiteSettings";
import Talk from "@/models/Talk";
import Testimonial from "@/models/Testimonial";
import Trait from "@/models/Trait";
import type {
  ICourse,
  IFilm,
  INavigationItem,
  IPage,
  IPost,
  IProject,
  IResearch,
  ISiteSettings,
  ITalk,
  ITestimonial,
  ITrait,
  Serialized,
} from "@/types";

/**
 * Convert Mongoose output into plain JSON (ObjectIds and Dates become
 * strings) so it can be passed as props to client components.
 */
function toPlain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

async function query<T>(label: string, fallback: T, run: () => Promise<unknown>): Promise<T> {
  try {
    await connectDB();
    return toPlain<T>(await run());
  } catch (error) {
    console.error(`[data] Failed to load ${label}:`, error instanceof Error ? error.message : error);
    return fallback;
  }
}

/**
 * Site settings, or the defaults GET /api/settings returns when none are
 * saved yet. Null only when the database is unreachable.
 */
export const getSettings = cache(() =>
  query<Serialized<ISiteSettings> | null>("settings", null, async () =>
    (await SiteSettings.findOne().lean()) ?? DEFAULT_SETTINGS
  )
);

export const getNavigation = cache(async (): Promise<Serialized<INavigationItem>[]> => {
  const items = await query<Serialized<INavigationItem>[]>("navigation", [], () =>
    NavigationItem.find().sort({ order: 1 }).lean()
  );
  return items.filter((item) => item.active !== false);
});

export const getTraits = cache(() =>
  query<Serialized<ITrait>[]>("traits", [], () => Trait.find().sort({ order: 1 }).lean())
);

export const getFilms = cache(() =>
  query<Serialized<IFilm>[]>("films", [], () => Film.find(PUBLISHED).sort({ order: 1, createdAt: -1 }).lean())
);

export const getProjects = cache(() =>
  query<Serialized<IProject>[]>("projects", [], () => Project.find(PUBLISHED).sort({ order: 1, createdAt: -1 }).lean())
);

export const getCourses = cache(() =>
  query<Serialized<ICourse>[]>("courses", [], () => Course.find(PUBLISHED).sort({ order: 1, createdAt: -1 }).lean())
);

export const getResearch = cache(() =>
  query<Serialized<IResearch>[]>("research", [], () => Research.find(PUBLISHED).sort({ year: -1, createdAt: -1 }).lean())
);

export const getTestimonials = cache(() =>
  query<Serialized<ITestimonial>[]>("testimonials", [], () => Testimonial.find(PUBLISHED).sort({ createdAt: -1 }).lean())
);

export const getTalks = cache(() =>
  query<Serialized<ITalk>[]>("talks", [], () => Talk.find(PUBLISHED).sort({ date: -1 }).lean())
);

/**
 * A public page's editable text blocks (headings, intros, timelines…), with
 * the starting wording for anything not edited yet. Never null: if the
 * database is unreachable the starting wording is used.
 */
export const getPageContent = cache(async (page: string): Promise<PageBlocks> => {
  const doc = await query<{ blocks?: PageBlocks } | null>(`page text (${page})`, null, () =>
    PageContent.findOne({ page }).lean()
  );
  return resolveBlocks(page, doc?.blocks);
});

/** A published rich page by its URL slug, or null. */
export const getPage = cache((slug: string) =>
  query<Serialized<IPage> | null>(`page ${slug}`, null, () => Page.findOne({ slug, ...PUBLISHED }).lean())
);

/** Slugs of all published pages, for pre-rendering. */
export const getPageSlugs = cache(async (): Promise<string[]> => {
  const pages = await query<{ slug: string }[]>("page slugs", [], () => Page.find(PUBLISHED).select("slug").lean());
  return pages.map((page) => page.slug);
});

export interface BlogPostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  /** Formatted for display, e.g. "Dec 19, 2026". */
  date: string;
  coverImage?: string;
  url: string;
}

export const formatPostDate = (date: Date | string) =>
  new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

const toSummary = (post: Serialized<IPost>): BlogPostSummary => ({
  id: String(post._id),
  slug: post.slug ?? "",
  title: post.title,
  excerpt: post.excerpt ?? "",
  date: formatPostDate(post.date),
  coverImage: post.coverImage || undefined,
  url: `/global-classroom/blog/${post.slug}`,
});

/** The newest published blog posts. */
export const getBlogPosts = cache(async (limit = 3): Promise<BlogPostSummary[]> => {
  const posts = await query<Serialized<IPost>[]>("posts", [], () =>
    Post.find(PUBLISHED).select("-content").sort({ date: -1 }).limit(limit).lean()
  );
  return posts.map(toSummary);
});

/** One page of published blog posts, newest first. */
export const getBlogPage = cache(async (page: number, perPage = 12) => {
  const [posts, total] = await Promise.all([
    query<Serialized<IPost>[]>(`posts page ${page}`, [], () =>
      Post.find(PUBLISHED).select("-content").sort({ date: -1 }).skip((page - 1) * perPage).limit(perPage).lean()
    ),
    query<number>("posts count", 0, () => Post.countDocuments(PUBLISHED)),
  ]);
  return { posts: posts.map(toSummary), total, pages: Math.max(1, Math.ceil(total / perPage)) };
});

export const getPost = cache((slug: string) =>
  query<Serialized<IPost> | null>(`post ${slug}`, null, () => Post.findOne({ slug, ...PUBLISHED }).lean())
);

/** The posts just before and after a post, for "previous / next" links. */
export const getAdjacentPosts = cache(async (date: Date | string) => {
  const [older, newer] = await Promise.all([
    query<Serialized<IPost> | null>("older post", null, () =>
      Post.findOne({ ...PUBLISHED, date: { $lt: new Date(date) } }).select("title slug").sort({ date: -1 }).lean()
    ),
    query<Serialized<IPost> | null>("newer post", null, () =>
      Post.findOne({ ...PUBLISHED, date: { $gt: new Date(date) } }).select("title slug").sort({ date: 1 }).lean()
    ),
  ]);
  return { older, newer };
});

// ---------- single items by URL slug (drafts are not found) ----------
export const getFilm = cache((slug: string) =>
  query<Serialized<IFilm> | null>(`film ${slug}`, null, () => Film.findOne({ slug, ...PUBLISHED }).lean())
);
export const getProject = cache((slug: string) =>
  query<Serialized<IProject> | null>(`project ${slug}`, null, () => Project.findOne({ slug, ...PUBLISHED }).lean())
);
export const getPaper = cache((slug: string) =>
  query<Serialized<IResearch> | null>(`paper ${slug}`, null, () => Research.findOne({ slug, ...PUBLISHED }).lean())
);
export const getTalk = cache((slug: string) =>
  query<Serialized<ITalk> | null>(`talk ${slug}`, null, () => Talk.findOne({ slug, ...PUBLISHED }).lean())
);
export const getCourse = cache((slug: string) =>
  query<Serialized<ICourse> | null>(`course ${slug}`, null, () => Course.findOne({ slug, ...PUBLISHED }).lean())
);
