import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import Page from "@/models/Page";
import { decodeEntities, wordpressApiBase } from "@/lib/wordpress";
import { slugify } from "@/lib/pages";
import { toPlainText } from "@/lib/sanitize";
import { revalidateSite } from "@/lib/revalidate";

interface WpPage {
  id: number;
  slug: string;
  link: string;
  parent: number;
  modified: string;
  title: { rendered: string };
  content: { rendered: string };
}

const FIELDS = "id,slug,link,parent,modified,title,content";

async function fetchWpPages(base: string, ids?: number[]): Promise<WpPage[]> {
  const pages: WpPage[] = [];
  for (let page = 1; page <= 10; page++) {
    const query = new URLSearchParams({ per_page: "100", page: String(page), _fields: FIELDS });
    if (ids) query.set("include", ids.join(","));
    const res = await fetch(`${base}/pages?${query}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`WordPress returned ${res.status}`);
    pages.push(...((await res.json()) as WpPage[]));
    if (page >= Number(res.headers.get("X-WP-TotalPages") || 1)) break;
  }
  return pages;
}

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function notConfigured() {
  return NextResponse.json(
    { error: "Set WORDPRESS_URL (e.g. https://ssameers.wordpress.com) in the environment to import from WordPress." },
    { status: 501 }
  );
}

// GET /api/admin/wordpress — List the WordPress site's pages and which are already imported
export async function GET() {
  if (!(await auth())?.user) return unauthorized();
  const base = wordpressApiBase();
  if (!base) return notConfigured();

  try {
    const [wpPages] = await Promise.all([fetchWpPages(base), connectDB()]);
    const imported = await Page.find({ "source.wpId": { $in: wpPages.map((p) => p.id) } })
      .select("source.wpId slug")
      .lean<{ source?: { wpId?: number }; slug: string }[]>();
    const importedSlugs = new Map(imported.map((p) => [p.source?.wpId, p.slug]));

    return NextResponse.json({
      site: process.env.WORDPRESS_URL,
      pages: wpPages.map((p) => ({
        id: p.id,
        title: decodeEntities(p.title.rendered) || "(untitled)",
        link: p.link,
        modified: p.modified,
        words: toPlainText(p.content.rendered).split(" ").filter(Boolean).length,
        importedSlug: importedSlugs.get(p.id) ?? null,
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    return NextResponse.json({ error: `Could not reach WordPress: ${message}` }, { status: 502 });
  }
}

// POST /api/admin/wordpress — Import the chosen WordPress pages as draft Pages
export async function POST(request: NextRequest) {
  if (!(await auth())?.user) return unauthorized();
  const base = wordpressApiBase();
  if (!base) return notConfigured();

  const body = await request.json().catch(() => null);
  const ids: number[] = Array.isArray(body?.ids)
    ? body.ids.filter((id: unknown): id is number => Number.isInteger(id)).slice(0, 100)
    : [];
  if (ids.length === 0) return NextResponse.json({ error: "Choose at least one page" }, { status: 400 });

  try {
    const [wpPages] = await Promise.all([fetchWpPages(base, ids), connectDB()]);
    const imported: string[] = [];
    const skipped: string[] = [];

    for (const wp of wpPages) {
      const title = decodeEntities(wp.title.rendered) || `WordPress page ${wp.id}`;
      if (await Page.exists({ "source.wpId": wp.id })) {
        skipped.push(title);
        continue;
      }
      let slug = slugify(wp.slug) || `page-${wp.id}`;
      if (await Page.exists({ slug })) slug = `${slug}-${wp.id}`;

      const text = toPlainText(wp.content.rendered);
      await Page.create({
        title,
        slug,
        content: wp.content.rendered, // sanitized by the model
        excerpt: text.length > 200 ? `${text.slice(0, 197)}...` : text,
        published: false,
        source: { wpId: wp.id, link: wp.link },
      });
      imported.push(title);
    }

    revalidateSite();
    return NextResponse.json({ imported, skipped });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    return NextResponse.json({ error: `Import failed: ${message}` }, { status: 502 });
  }
}
