// A blog post as a page from a journal: the cover photo taped on, the date
// pencilled in the corner. The post itself is read on WordPress, in a new tab.
import { ArrowUpRight, PenTool } from "lucide-react";
import CoverImage from "@/components/ui/CoverImage";
import type { BlogPostSummary } from "@/lib/data";
import { cn } from "@/lib/utils";

const TILT = [-1.2, 0.9, -0.6, 1.3, -1, 0.5];

export default function BlogCard({ post, index = 0, className }: { post: BlogPostSummary; index?: number; className?: string }) {
  return (
    <a
      href={post.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("group relative flex outline-none", className)}
    >
      <article
        className="bg-ruled relative flex w-full flex-col bg-paper p-5 pt-6 shadow-[0_12px_30px_var(--shadow-color)] transition-all duration-300 group-hover:-translate-y-1 group-hover:rotate-0! group-hover:shadow-[0_22px_44px_var(--shadow-color)] group-focus-visible:ring-2 group-focus-visible:ring-ring md:p-6"
        style={{ rotate: `${TILT[index % TILT.length]}deg`, ["--rule" as string]: "1.75rem" }}
      >
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-mono text-[0.6rem] tracking-[0.2em] text-muted uppercase">{post.number ? `Entry № ${post.number}` : "Entry"}</span>
          <time className="font-hand text-xl leading-none text-accent">{post.date}</time>
        </div>
        {post.coverImage ? (
          <div className="relative mt-4 -rotate-1 bg-[#fdfbf6] p-1.5 pb-2 shadow-md">
            <span className="tape -top-3 left-1/2 w-20 -translate-x-1/2 rotate-[3deg]" aria-hidden />
            <div className="relative aspect-video overflow-hidden">
              <CoverImage src={post.coverImage} alt="" className="saturate-[0.9] transition-transform duration-500 group-hover:scale-105" />
            </div>
          </div>
        ) : (
          <PenTool className="mt-4 size-8 text-accent/40" aria-hidden />
        )}
        {post.category && <p className="mt-4 -mb-2 text-xs font-medium text-accent">{post.category}</p>}
        <h2 className="mt-4 font-heading text-xl leading-snug font-semibold text-heading transition-colors group-hover:text-accent">{post.title}</h2>
        {post.excerpt && <p className="mt-2 line-clamp-4 text-sm leading-[1.75rem] text-muted">{post.excerpt}</p>}
        <span className="mt-auto inline-flex items-center pt-3 gap-1 font-hand text-xl text-accent">
          read on the blog
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          <span className="sr-only">(opens in a new tab)</span>
        </span>
      </article>
    </a>
  );
}
