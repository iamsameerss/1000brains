import { ExternalLink, PenTool } from "lucide-react";
import CoverImage from "@/components/ui/CoverImage";
import type { BlogPostSummary } from "@/lib/data";

/** A blog post card; the post itself is read on WordPress, in a new tab. */
export default function BlogCard({ post }: { post: BlogPostSummary }) {
  return (
    <a href={post.url} target="_blank" rel="noopener noreferrer" className="block h-full group">
      <article className="glass-card overflow-hidden h-full flex flex-col">
        <div className="relative aspect-video bg-gradient-to-br from-primary/10 to-accent/15 flex items-center justify-center overflow-hidden">
          {post.coverImage ? (
            <CoverImage src={post.coverImage} alt="" className="group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <PenTool className="w-10 h-10 text-accent/30" aria-hidden />
          )}
        </div>
        <div className="p-6 flex flex-col flex-1">
          <time className="text-xs text-muted font-body mb-2">{post.date}</time>
          <h3 className="font-heading font-semibold text-lg leading-snug mb-2 group-hover:text-accent transition-colors">
            {post.title}
          </h3>
          {post.excerpt && <p className="text-sm text-muted font-body line-clamp-3 mb-4">{post.excerpt}</p>}
          <span className="mt-auto inline-flex items-center gap-1.5 text-sm text-accent font-body font-medium">
            Read on the blog
            <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            <span className="sr-only">(opens in a new tab)</span>
          </span>
        </div>
      </article>
    </a>
  );
}
