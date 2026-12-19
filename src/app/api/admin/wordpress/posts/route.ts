import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import Post from "@/models/Post";
import { decodeEntities, wordpressApiBase } from "@/lib/wordpress";
import { slugify } from "@/lib/pages";
import { uniqueSlug } from "@/lib/slug";
import { toPlainText } from "@/lib/sanitize";
import { revalidateSite } from "@/lib/revalidate";
import type { Model } from "mongoose";

// Importing a few hundred posts can take a while.
export const maxDuration = 300;

interface WpPost {
  id: number;
  slug: string;
  link: string;
  date_gmt: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  jetpack_featured_media_url?: string;
}

const FIELDS = "id,slug,link,date_gmt,title,excerpt,content,jetpack_featured_media_url";

async function fetchAllPosts(base: string): Promise<WpPost[]> {
  const posts: WpPost[] = [];
  for (let page = 1; page <= 50; page++) {
    const query = new URLSearchParams({ per_page: "100", page: String(page), _fields: FIELDS, orderby: "date", order: "asc" });
    const res = await fetch(`${base}/posts?${query}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`WordPress returned ${res.status}`);
    posts.push(...((await res.json()) as WpPost[]));
    if (page >= Number(res.headers.get("X-WP-TotalPages") || 1)) break;
  }
  return posts;
}

async function guard() {
  if (!(await auth())?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const base = wordpressApiBase();
  if (!base) {
    return NextResponse.json(
      { error: "Set WORDPRESS_URL (e.g. https://ssameers.wordpress.com) in the environment to import from WordPress." },
      { status: 501 }
    );
  }
  return base;
}

// GET /api/admin/wordpress/posts — How many blog posts WordPress has, and how many are imported
export async function GET() {
  const base = await guard();
  if (typeof base !== "string") return base;
  try {
    const [res] = await Promise.all([fetch(`${base}/posts?per_page=1&_fields=id`, { cache: "no-store" }), connectDB()]);
    if (!res.ok) throw new Error(`WordPress returned ${res.status}`);
    const total = Number(res.headers.get("X-WP-Total") || 0);
    const imported = await Post.countDocuments({ "source.wpId": { $exists: true } });
    return NextResponse.json({ total, imported });
  } catch (error) {
    console.error("WordPress posts check failed", error);
    return NextResponse.json({ error: "Could not reach the WordPress site." }, { status: 502 });
  }
}

// POST /api/admin/wordpress/posts — Import every blog post not imported yet (published, as on WordPress)
export async function POST() {
  const base = await guard();
  if (typeof base !== "string") return base;
  try {
    const [wpPosts] = await Promise.all([fetchAllPosts(base), connectDB()]);
    const existing = new Set(
      (await Post.find({ "source.wpId": { $exists: true } }).select("source.wpId").lean<{ source?: { wpId?: number } }[]>()).map(
        (p) => p.source?.wpId
      )
    );

    let added = 0;
    for (const wp of wpPosts) {
      if (existing.has(wp.id)) continue;
      const title = decodeEntities(wp.title.rendered) || `Post ${wp.id}`;
      let wpSlug = wp.slug;
      try {
        wpSlug = decodeURIComponent(wp.slug);
      } catch {
        // keep the raw slug
      }
      const slug = await uniqueSlug(Post as unknown as Model<unknown>, slugify(wpSlug) || slugify(title) || `post-${wp.id}`);
      const excerpt = toPlainText(wp.excerpt.rendered).replace(/\s*(\[…\]|\[&hellip;\]|…)\s*$/, "…");
      await Post.create({
        title,
        slug,
        excerpt: excerpt.length > 300 ? `${excerpt.slice(0, 297).trimEnd()}…` : excerpt,
        content: wp.content.rendered, // sanitized by the model
        date: new Date(`${wp.date_gmt}Z`),
        coverImage: wp.jetpack_featured_media_url || "",
        published: true,
        source: { wpId: wp.id, link: wp.link },
      });
      added++;
    }
    if (added) revalidateSite();
    return NextResponse.json({ total: wpPosts.length, added, skipped: wpPosts.length - added });
  } catch (error) {
    console.error("WordPress post import failed", error);
    return NextResponse.json({ error: "The import failed part-way; run it again to continue." }, { status: 502 });
  }
}
