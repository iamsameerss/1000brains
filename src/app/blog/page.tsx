import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import SiteShell from "@/components/layout/SiteShell";
import BlogCard from "@/components/blog/BlogCard";
import EmptyState from "@/components/ui/EmptyState";
import { getBlogPage, getPageContent, getSettings } from "@/lib/data";
import GradientTitle from "@/components/ui/GradientTitle";

// The posts come from WordPress, refreshed every 5 minutes.
export const metadata: Metadata = {
  title: "Blog",
  description: "Writing by Prof. Sameer Sahasrabudhe on learning, design, films and more.",
};

const PER_PAGE = 12;

type Props = { searchParams: Promise<{ page?: string }> };

export default async function BlogPage({ searchParams }: Props) {
  const requested = Number.parseInt((await searchParams).page ?? "1", 10);
  const page = Number.isFinite(requested) && requested > 0 ? requested : 1;
  const [{ posts, total, pages }, settings, content] = await Promise.all([
    getBlogPage(page, PER_PAGE),
    getSettings(),
    getPageContent("blog"),
  ]);
  const hero = content.hero;
  const visits = settings?.stats?.blogVisits ?? 0;
  const stats = [
    ...(visits > 0 ? [{ value: `${formatNumber(visits)}+`, label: "Blog visits" }] : []),
    ...(total > 0 ? [{ value: formatNumber(total), label: total === 1 ? "Post" : "Posts" }] : []),
  ];
  const blogUrl = settings?.socialLinks?.blog || process.env.WORDPRESS_URL;
  const pageHref = (n: number) => (n === 1 ? "/blog" : `/blog?page=${n}`);

  return (
    <SiteShell>
      <main className="pt-24 flex-1">
        <section className="py-12 md:py-16 px-6">
          <div className="section-container">
            <header className="mb-12">
              {hero.eyebrow && (
                <p className="text-accent text-sm font-body tracking-wider uppercase mb-3">{hero.eyebrow}</p>
              )}
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-4">
                <GradientTitle title={hero.title} highlight={hero.highlight} />
              </h1>
              {hero.subtitle && <p className="text-muted font-body max-w-2xl text-lg leading-relaxed mb-4">{hero.subtitle}</p>}
              <div className="flex flex-wrap items-end gap-x-10 gap-y-4 mt-8">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="text-3xl md:text-4xl font-heading font-bold gradient-text">{stat.value}</p>
                    <p className="text-sm text-muted font-body mt-1">{stat.label}</p>
                  </div>
                ))}
                {blogUrl && (
                  <a
                    href={blogUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[var(--border)] text-sm font-body font-medium hover:border-accent hover:text-accent transition-colors"
                  >
                    Follow the blog
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </header>

            {posts.length === 0 && <EmptyState>No posts here yet.</EmptyState>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>

            {pages > 1 && (
              <nav aria-label="Pages" className="flex items-center justify-between gap-4 mt-12">
                {page > 1 ? (
                  <Link href={pageHref(page - 1)} className="inline-flex items-center gap-2 text-sm font-body font-medium text-accent">
                    <ArrowLeft className="w-4 h-4" />
                    Newer posts
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-sm text-muted font-body">
                  Page {Math.min(page, pages)} of {pages}
                </span>
                {page < pages ? (
                  <Link href={pageHref(page + 1)} className="inline-flex items-center gap-2 text-sm font-body font-medium text-accent">
                    Older posts
                    <ArrowRight className="w-4 h-4" />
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
