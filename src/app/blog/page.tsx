import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";
import { TRIO_GRID, trioCell } from "@/lib/last-row";
import SiteShell from "@/components/layout/SiteShell";
import BlogCard from "@/components/blog/BlogCard";
import EmptyState from "@/components/ui/EmptyState";
import { getBlogCategories, getBlogPage, getBlogVisits, getPageContent, getSettings } from "@/lib/data";
import { ScrollToCurrent } from "@/components/studio/ScrollToCurrent";
import { PageHero } from "@/components/studio/PageHero";

// The posts come from WordPress, refreshed every 5 minutes.
export const metadata: Metadata = {
  title: "Journal",
  description: "The journal and blog of Prof. Sameer Sahasrabudhe (समीर सहस्रबुद्धे), IIT Gandhinagar: writing on learning, teaching, design, films and more.",
};

const PER_PAGE = 12;

type Props = { searchParams: Promise<{ page?: string; category?: string }> };

export default async function BlogPage({ searchParams }: Props) {
  const params = await searchParams;
  const requested = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(requested) && requested > 0 ? requested : 1;
  const categories = await getBlogCategories();
  // An unknown or empty category shows every post.
  const category = categories.find((c) => c.slug === params.category)?.slug;
  const [{ posts, pages }, { total }, settings, content, visits] = await Promise.all([
    getBlogPage(page, PER_PAGE, category),
    getBlogPage(1, PER_PAGE),
    getSettings(),
    getPageContent("blog"),
    getBlogVisits(),
  ]);
  const hero = content.hero;
  const stats = [
    ...(visits > 0 ? [{ value: `${formatNumber(visits)}+`, label: "visits so far" }] : []),
    ...(total > 0 ? [{ value: formatNumber(total), label: total === 1 ? "entry written" : "entries written" }] : []),
  ];
  const blogUrl = settings?.socialLinks?.blog;
  const blogHref = (slug: string | undefined, n = 1) => {
    const query = new URLSearchParams({ ...(slug ? { category: slug } : {}), ...(n > 1 ? { page: String(n) } : {}) }).toString();
    return query ? `/blog?${query}` : "/blog";
  };
  const pageHref = (n: number) => blogHref(category, n);

  return (
    <SiteShell>
      <main className="flex-1 pt-24">
        <PageHero eyebrow={hero.eyebrow} title={hero.title} highlight={hero.highlight} subtitle={hero.subtitle} sheet="Journal">
          {/* The cover of the journal, with the numbers written on it */}
          <div className="relative mx-auto max-w-sm rotate-[-3deg] lg:mr-6">
            <div className="relative rounded-r-2xl rounded-l-md bg-primary p-8 pl-12 text-white shadow-[0_30px_60px_var(--shadow-color)]">
              {/* Spine and elastic band */}
              <span aria-hidden className="absolute inset-y-0 left-0 w-6 rounded-l-md bg-black/25" />
              <span aria-hidden className="absolute inset-y-0 right-10 w-2.5 bg-accent shadow-[1px_0_2px_rgba(0,0,0,0.3)]" />
              <p className="font-mono text-[0.6rem] tracking-[0.3em] uppercase opacity-70">Notebook · vol. 1000</p>
              <p className="mt-4 font-brush text-4xl leading-tight">१००० brains</p>
              <dl className="mt-8 space-y-4 pr-8">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <dt className="font-hand text-xl opacity-75">{stat.label}</dt>
                    <dd className="font-hand text-5xl leading-none font-bold text-[#f6d58e]">{stat.value}</dd>
                  </div>
                ))}
              </dl>
              {blogUrl && (
                <a
                  href={blogUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 font-hand text-xl text-white backdrop-blur hover:bg-white/25"
                >
                  follow the blog
                  <ArrowUpRight className="size-4" />
                </a>
              )}
            </div>
          </div>
        </PageHero>

        <section className="pb-24">
          <div className="section-container">
            {categories.length > 0 && (
              <nav aria-label="Blog categories" className="mb-12">
                {/* One row to swipe on phones; wraps from sm up. */}
                <ScrollToCurrent current={category ?? "all"} className="flex gap-2 overflow-x-auto [scrollbar-width:none] sm:flex-wrap sm:overflow-visible">
                  {[{ slug: undefined, name: "All", count: total }, ...categories].map((c) => {
                    const active = c.slug === category;
                    return (
                      <li key={c.name} className="shrink-0">
                        <Link
                          href={blogHref(c.slug)}
                          scroll={false}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active ? "border-accent bg-accent text-white" : "border-border bg-paper text-foreground/75 hover:border-accent hover:text-accent",
                          )}
                        >
                          {c.name}
                          <span className={cn("text-xs", active ? "text-white/80" : "text-foreground/50")}>{c.count}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ScrollToCurrent>
              </nav>
            )}

            {posts.length === 0 && <EmptyState>No posts here yet.</EmptyState>}
            {/* A grid, not columns, so the newest posts read across each row. */}
            <div className={cn("gap-x-8 gap-y-10", TRIO_GRID)}>
              {posts.map((post, i) => (
                <BlogCard key={post.id} post={post} index={(page - 1) * PER_PAGE + i} className={trioCell(i, posts.length)} />
              ))}
            </div>

            {pages > 1 && (
              <nav aria-label="Pages" className="mt-16 flex items-center justify-between gap-4 border-t-2 border-dashed border-border pt-8">
                {page > 1 ? (
                  <Link href={pageHref(page - 1)} className="font-hand text-2xl text-accent hover:text-accent-dark">
                    ← newer entries
                  </Link>
                ) : (
                  <span />
                )}
                <span className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
                  Page {Math.min(page, pages)} of {pages}
                </span>
                {page < pages ? (
                  <Link href={pageHref(page + 1)} className="font-hand text-2xl text-accent hover:text-accent-dark">
                    older entries →
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            )}
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
