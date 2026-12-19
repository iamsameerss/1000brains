import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, PenTool } from "lucide-react";
import SiteShell from "@/components/layout/SiteShell";
import CoverImage from "@/components/ui/CoverImage";
import EmptyState from "@/components/ui/EmptyState";
import { getBlogPage } from "@/lib/data";

export const metadata: Metadata = {
  title: "Blog · Global Classroom",
  description: "Writing by Prof. Sameer Sahasrabudhe on learning, design, films and more.",
};

const PER_PAGE = 12;

type Props = { searchParams: Promise<{ page?: string }> };

export default async function BlogPage({ searchParams }: Props) {
  const requested = Number.parseInt((await searchParams).page ?? "1", 10);
  const page = Number.isFinite(requested) && requested > 0 ? requested : 1;
  const { posts, total, pages } = await getBlogPage(page, PER_PAGE);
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
              </p>
            </header>

            {posts.length === 0 && <EmptyState>No posts here yet.</EmptyState>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <Link key={post.id} href={post.url} className="block group">
                  <article className="glass-card overflow-hidden h-full flex flex-col">
                    <div className="relative aspect-video bg-gradient-to-br from-primary/10 to-accent/15 flex items-center justify-center overflow-hidden">
                      {post.coverImage ? (
                        <CoverImage src={post.coverImage} alt="" className="group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <PenTool className="w-10 h-10 text-accent/30" aria-hidden />
                      )}
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <PenTool className="w-4 h-4 text-accent" />
                        <time className="text-xs text-muted font-body">{post.date}</time>
                      </div>
                      <h2 className="font-heading font-semibold text-lg mb-2 group-hover:text-accent transition-colors">
                        {post.title}
                      </h2>
                      {post.excerpt && <p className="text-sm text-muted font-body line-clamp-3 mb-4">{post.excerpt}</p>}
                      <span className="mt-auto inline-flex items-center gap-1.5 text-sm text-accent font-body font-medium">
                        Read more
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </article>
                </Link>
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
