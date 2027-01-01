// The three newest posts from the WordPress journal, with a button to follow
// it. Used on the home page and on Rhythm and Words.
import Link from "next/link";
import { ArrowRight, BellRing } from "lucide-react";
import BlogCard from "@/components/blog/BlogCard";
import type { BlogPostSummary } from "@/lib/data";
import { TRIO_GRID, trioCell } from "@/lib/last-row";
import type { PageBlock } from "@/lib/page-content";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SectionHead } from "@/components/studio/SectionHead";

export function LatestPosts({
  posts,
  heading,
  label,
  followUrl,
}: {
  posts: BlogPostSummary[];
  heading: PageBlock;
  label: string;
  /** The WordPress blog, where the Subscribe box is. */
  followUrl?: string;
}) {
  const shown = posts.slice(0, 3);
  if (shown.length === 0) return null;

  return (
    <section id="latest" className="scroll-mt-24 py-14 md:py-20">
      <div className="section-container">
        <SectionHead
          label={label}
          title={heading.title}
          highlight={heading.highlight}
          subtitle={heading.subtitle}
          action={
            <div className="flex flex-wrap gap-3">
              {followUrl && (
                <Button asChild size="lg">
                  <a href={followUrl} target="_blank" rel="noopener noreferrer">
                    <BellRing />
                    Follow
                    <span className="sr-only">the journal by email (opens WordPress in a new tab)</span>
                  </a>
                </Button>
              )}
              <Button asChild size="lg" variant="outline">
                <Link href="/blog">
                  All stories
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          }
        />
        <ScrollReveal stagger={0.08} className={cn("gap-x-8 gap-y-10", TRIO_GRID)}>
          {shown.map((post, i) => (
            <div key={post.id} data-reveal className={cn("flex", trioCell(i, shown.length))}>
              <BlogCard post={post} index={i} className="w-full" />
            </div>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
