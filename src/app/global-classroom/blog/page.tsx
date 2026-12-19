import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import SiteShell from "@/components/layout/SiteShell";
import BlogCard from "@/components/blog/BlogCard";
import EmptyState from "@/components/ui/EmptyState";
import { getBlogPage, getSettings } from "@/lib/data";

// The posts come from WordPress, refreshed every 5 minutes.
export const metadata: Metadata = {
  title: "Blog · Global Classroom",
  description: "Writing by Prof. Sameer Sahasrabudhe on learning, design, films and more.",
};

const PER_PAGE = 12;

type Props = { searchParams: Promise<{ page?: string }> };

export default async function BlogPage({ searchParams }: Props) {
  const requested = Number.parseInt((await searchParams).page ?? "1", 10);
  const page = Number.isFinite(requested) && requested > 0 ? requested : 1;
  const [{ posts, total, pages }, settings] = await Promise.all([getBlogPage(page, PER_PAGE), getSettings()]);
  const blogUrl = settings?.socialLinks?.blog || process.env.WORDPRESS_URL;
  const pageHref = (n: number) => (n === 1 ? "/global-classroom/blog" : `/global-classroom/blog?page=${n}`);

  return (
    <SiteShell>
      <main className="pt-24 flex-1">
        <section className="py-12 md:py-16 px-6">
          <div className="section-container">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-1.5 text-sm font-body text-muted">
                <li className="flex items-center gap-1.5">
                  <Link href="/global-classroom" className="hover:text-accent transition-colors">
                    Global Classroom
                  </Link>
                  <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden />
                </li>
                <li aria-current="page" className="text-foreground/80">
                  Blog
                </li>
              </ol>
            </nav>

            <header className="mb-12">
              <h1 className="text-4xl md:text-5xl font-heading font-bold mb-3">Blog</h1>
              <p className="text-muted font-body">
                {total} {total === 1 ? "post" : "posts"}
                {pages > 1 && ` · page ${page} of ${pages}`}
                {blogUrl && (
                  <>
                    {" · "}
                    <a href={blogUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                      Follow the blog
                    </a>
                  </>
                )}
              </p>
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
