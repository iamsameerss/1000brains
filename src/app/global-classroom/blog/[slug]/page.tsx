import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import DetailPage, { MetaChip } from "@/components/detail/DetailPage";
import RichText from "@/components/ui/RichText";
import { formatPostDate, getAdjacentPosts, getPost } from "@/lib/data";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

// Pages render on first visit and are then cached; admin edits revalidate them.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return {
    title: `${post.title} · Blog`,
    description: post.excerpt || undefined,
    openGraph: post.coverImage ? { images: [post.coverImage] } : undefined,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const { older, newer } = await getAdjacentPosts(post.date);

  return (
    <DetailPage
      crumbs={[
        { label: "Global Classroom", href: "/global-classroom" },
        { label: "Blog", href: "/global-classroom/blog" },
      ]}
      title={post.title}
      meta={
        <MetaChip tone="accent">
          <Calendar className="w-3.5 h-3.5" />
          {formatPostDate(post.date)}
        </MetaChip>
      }
    >
      <RichText html={post.content} className="font-body leading-relaxed text-foreground/90" />

      {(older || newer) && (
        <nav aria-label="More posts" className="grid sm:grid-cols-2 gap-4 mt-14">
          {newer ? (
            <Link href={`/global-classroom/blog/${newer.slug}`} className="glass-card p-5 group">
              <span className="flex items-center gap-1.5 text-xs text-muted font-body mb-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                Newer
              </span>
              <span className="font-heading font-semibold group-hover:text-accent transition-colors">{newer.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {older && (
            <Link href={`/global-classroom/blog/${older.slug}`} className="glass-card p-5 group sm:text-right">
              <span className="flex items-center sm:justify-end gap-1.5 text-xs text-muted font-body mb-1">
                Older
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span className="font-heading font-semibold group-hover:text-accent transition-colors">{older.title}</span>
            </Link>
          )}
        </nav>
      )}
    </DetailPage>
  );
}
