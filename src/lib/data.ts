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
import { BLOG_CATEGORIES, categoriesOf } from "@/lib/blog-categories";
import { codeEmails, codeEmailsIn } from "@/lib/coded-email";
import { DEFAULT_SETTINGS } from "@/lib/site-defaults";
import { PUBLISHED } from "@/lib/drafts";
import { resolveBlocks, type PageBlocks } from "@/lib/page-content";
import { decodeEntities, visitsIn, wordpressApiBase } from "@/lib/wordpress";
import { toPlainText } from "@/lib/sanitize";
import { TRAIT_TARGETS } from "@/lib/traits";
import { truncate } from "@/lib/utils";
import Page from "@/models/Page";
import Post, { firstImage } from "@/models/Post";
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
import { NAV_ITEMS } from "@/types";

/**
 * Convert Mongoose output into plain JSON (ObjectIds and Dates become
 * strings) so it can be passed as props to client components. Email
 * addresses are coded here, because props end up in the page source.
 */
function toPlain<T>(value: unknown): T {
  return codeEmailsIn(JSON.parse(JSON.stringify(value)) as T);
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
  return withNewNames(items.filter((item) => item.active !== false));
});

/** The menu's names before January 2027. */
const OLD_NAMES: Record<string, string> = {
  "/visual-narrative": "Visual Narrative",
  "/edtech-lab": "EdTech Lab",
  "/global-classroom": "Global Classroom",
  "/interdisciplinary": "Interdisciplinary",
  "/blog": "Blog",
};

/**
 * A menu saved with the old names gets the new names and order. Once it is
 * saved with new names in the admin, it shows exactly as saved.
 */
function withNewNames(items: Serialized<INavigationItem>[]) {
  if (!items.some((item) => OLD_NAMES[item.href] === item.label)) return items;
  const place = (href: string) => NAV_ITEMS.findIndex((item) => item.href === href);
  return items
    .map((item) => (OLD_NAMES[item.href] === item.label ? { ...item, label: NAV_ITEMS[place(item.href)].label } : item))
    .sort((a, b) => (place(a.href) < 0 || place(b.href) < 0 ? a.order - b.order : place(a.href) - place(b.href)));
}

export const getTraits = cache(async () => {
  const traits = await query<Serialized<ITrait>[]>("traits", [], () => Trait.find().sort({ order: 1 }).lean());
  // The talks moved to the Teach page.
  return traits.map((trait) => (trait.targetUrl === "/interdisciplinary#talks" ? { ...trait, targetUrl: TRAIT_TARGETS.Speaker } : trait));
});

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
  title: string;
  excerpt: string;
  /** Formatted for display, e.g. "Dec 19, 2026". */
  date: string;
  coverImage?: string;
  /** The post on WordPress, where it is read. */
  url: string;
  /** The name of its category, when it has one. */
  category?: string;
}

const formatPostDate = (date: Date | string) =>
  new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

interface WpPostCard {
  id: number;
  link: string;
  date_gmt: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content?: { rendered: string };
  jetpack_featured_media_url?: string;
}

/** A card-sized copy of a WordPress image (the site resizes on request). */
function cardImage(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    if (!/(^|\.)(wordpress\.com|wp\.com)$/.test(u.hostname)) return url;
    u.search = "";
    u.searchParams.set("w", "800");
    return u.toString();
  } catch {
    return undefined;
  }
}

const excerptOf = (html: string) => truncate(decodeEntities(toPlainText(html)).replace(/\s*\[…\]$|\s*\[&hellip;\]$/, ""), 220);

function wpCard(post: WpPostCard): BlogPostSummary {
  return {
    id: String(post.id),
    title: decodeEntities(post.title.rendered) || "Untitled",
    excerpt: codeEmails(excerptOf(post.excerpt.rendered || post.content?.rendered || "")),
    date: formatPostDate(`${post.date_gmt}Z`),
    coverImage: cardImage(post.jetpack_featured_media_url || firstImage(post.content?.rendered ?? "")),
    url: post.link,
  };
}

const WP_CACHE = { next: { revalidate: 300 } };

async function wpList<T>(url: string): Promise<{ items: T[]; pages: number }> {
  const res = await fetch(url, WP_CACHE);
  if (!res.ok) throw new Error(`WordPress returned ${res.status}`);
  return { items: (await res.json()) as T[], pages: Number(res.headers.get("X-WP-TotalPages") || 1) };
}

/**
 * Visits to the blog, read from the "Blog Stats" box on the WordPress home page
 * (the API doesn't offer the number), at most once an hour. The number saved in
 * the admin is used when WordPress is down or the box is removed.
 */
export const getBlogVisits = cache(async (): Promise<number> => {
  const site = process.env.WORDPRESS_URL;
  if (site) {
    try {
      const res = await fetch(site, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`WordPress returned ${res.status}`);
      const visits = visitsIn(await res.text());
      if (visits) return visits;
      throw new Error("no Blog Stats box on the page");
    } catch (error) {
      console.error("[data] Blog visits unavailable, using the saved number:", error instanceof Error ? error.message : error);
    }
  }
  return (await getSettings())?.stats?.blogVisits ?? 0;
});

/**
 * Every post's id with its categories, newest first: what the category buttons
 * filter and count by. Null when WordPress cannot be reached; the blog then
 * shows without buttons.
 */
const getBlogIndex = cache(async (): Promise<{ id: number; categories: string[] }[] | null> => {
  const apiBase = wordpressApiBase();
  if (!apiBase) return null;
  type Row = { id: number; categories?: number[] };
  const postsUrl = (page: number) => `${apiBase}/posts?per_page=100&page=${page}&_fields=id,categories`;
  try {
    const [names, first] = await Promise.all([
      wpList<{ id: number; name: string }>(`${apiBase}/categories?per_page=100&_fields=id,name`),
      wpList<Row>(postsUrl(1)),
    ]);
    const rest = await Promise.all(Array.from({ length: Math.max(0, first.pages - 1) }, (_, i) => wpList<Row>(postsUrl(i + 2))));
    const nameOf = new Map(names.items.map((c) => [c.id, decodeEntities(c.name)]));
    return [first, ...rest].flatMap((list) =>
      list.items.map((post) => ({ id: post.id, categories: categoriesOf(post.id, (post.categories ?? []).map((id) => nameOf.get(id) ?? "")) }))
    );
  } catch (error) {
    console.error("[data] Blog categories unavailable:", error instanceof Error ? error.message : error);
    return null;
  }
});

/** The categories that have posts, for the buttons on the blog. */
export const getBlogCategories = cache(async () => {
  const index = (await getBlogIndex()) ?? [];
  return BLOG_CATEGORIES.map(({ slug, name }) => ({ slug, name, count: index.filter((post) => post.categories.includes(slug)).length })).filter(
    (category) => category.count > 0
  );
});

/**
 * A page of blog posts, newest first, read live from WordPress (cached for 5
 * minutes) so new posts appear on their own; `category` (a slug) keeps only
 * that category. If WordPress cannot be reached, the copy saved in the
 * database is shown instead.
 */
export const getBlogPage = cache(async (page = 1, perPage = 12, category?: string) => {
  const apiBase = wordpressApiBase();
  if (apiBase) {
    try {
      const index = await getBlogIndex();
      const inCategory = category && index ? index.filter((post) => post.categories.includes(category)) : null;
      const ids = inCategory?.slice((page - 1) * perPage, page * perPage).map((post) => post.id);
      const filteredPages = Math.max(1, Math.ceil((inCategory?.length ?? 0) / perPage));
      if (ids?.length === 0) return { posts: [], total: inCategory?.length ?? 0, pages: filteredPages };
      const query = new URLSearchParams({
        page: String(ids ? 1 : page),
        per_page: String(perPage),
        ...(ids ? { include: ids.join(",") } : {}),
        _fields: "id,link,date_gmt,title,excerpt,content,jetpack_featured_media_url",
      });
      const res = await fetch(`${apiBase}/posts?${query}`, WP_CACHE);
      // WordPress answers 400 for a page past the end.
      if (res.status === 400) return { posts: [], total: Number(res.headers.get("X-WP-Total") || 0), pages: 1 };
      if (!res.ok) throw new Error(`WordPress returned ${res.status}`);
      const total = Number(res.headers.get("X-WP-Total") || 0);
      const slugOf = new Map(index?.map((post) => [post.id, post.categories[0]]));
      const posts = ((await res.json()) as WpPostCard[]).map((post) => ({
        ...wpCard(post),
        // Under a button, the card says that category even if the post has more.
        category: BLOG_CATEGORIES.find((c) => c.slug === (inCategory ? category : slugOf.get(post.id)))?.name,
      }));
      if (inCategory) return { posts, total: inCategory.length, pages: filteredPages };
      return { posts, total, pages: Math.max(1, Number(res.headers.get("X-WP-TotalPages") || 1)) };
    } catch (error) {
      console.error("[data] WordPress blog unavailable, using the saved copy:", error instanceof Error ? error.message : error);
    }
  }
  return savedBlogPage(page, perPage);
});

/** The newest blog posts, for the Global Classroom page. */
export const getBlogPosts = cache(async (limit = 3) => (await getBlogPage(1, limit)).posts);

async function savedBlogPage(page: number, perPage: number) {
  const [posts, total] = await Promise.all([
    query<Serialized<IPost>[]>(`saved posts page ${page}`, [], () =>
      Post.find({ ...PUBLISHED, "source.link": { $exists: true } })
        .select("title excerpt date coverImage source")
        .sort({ date: -1 })
        .skip((page - 1) * perPage)
        .limit(perPage)
        .lean()
    ),
    query<number>("saved posts count", 0, () => Post.countDocuments({ ...PUBLISHED, "source.link": { $exists: true } })),
  ]);
  return {
    posts: posts.map((post) => ({
      id: String(post._id),
      title: post.title,
      excerpt: post.excerpt ?? "",
      date: formatPostDate(post.date),
      coverImage: cardImage(post.coverImage || undefined),
      url: post.source?.link ?? "",
    })),
    total,
    pages: Math.max(1, Math.ceil(total / perPage)),
  };
}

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
