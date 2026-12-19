import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookOpen, Calendar, ExternalLink, Users } from "lucide-react";
import DetailPage, { ActionLink, MetaChip } from "@/components/detail/DetailPage";
import RichText from "@/components/ui/RichText";
import { getPaper } from "@/lib/data";
import { paperLink } from "@/lib/items";
import { plainText } from "@/lib/text";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

// Pages render on first visit and are then cached; admin edits revalidate them.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const paper = await getPaper((await params).slug);
  if (!paper) return {};
  return { title: `${paper.title} · Research`, description: plainText(paper.abstract, 160) || undefined };
}

const STATUS_LABEL = { published: "Published", "in-progress": "In progress", funded: "Funded project" } as const;

export default async function PaperPage({ params }: Props) {
  const paper = await getPaper((await params).slug);
  if (!paper) notFound();
  const link = paperLink(paper);

  return (
    <DetailPage
      crumbs={[
        { label: "EdTech Lab", href: "/edtech-lab" },
        { label: "Research", href: "/edtech-lab#research" },
      ]}
      eyebrow={STATUS_LABEL[paper.status] ?? paper.status}
      title={paper.title}
      subtitle={paper.journal ? <span className="italic">{paper.journal}</span> : undefined}
      meta={
        <>
          {paper.year ? (
            <MetaChip tone="accent">
              <Calendar className="w-3.5 h-3.5" />
              {paper.year}
            </MetaChip>
          ) : null}
          {paper.status === "funded" && paper.fundingSource && <MetaChip>Funded by {paper.fundingSource}</MetaChip>}
          {paper.tags.map((tag) => (
            <MetaChip key={tag}>{tag}</MetaChip>
          ))}
        </>
      }
    >
      {paper.authors.length > 0 && (
        <p className="flex items-start gap-2 text-muted font-body mb-8">
          <Users className="w-4 h-4 mt-1 shrink-0" />
          {paper.authors.join(", ")}
        </p>
      )}
      {paper.abstract ? (
        <section className="mb-8 border-l-4 border-accent/50 bg-surface-alt/60 p-6 md:p-8">
          <h2 className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-muted mb-3">
            <BookOpen className="w-4 h-4" />
            Abstract
          </h2>
          <RichText html={paper.abstract} className="font-body leading-relaxed text-foreground/90" />
        </section>
      ) : null}
      {link && (
        <ActionLink href={link}>
          Read paper
          <ExternalLink className="w-4 h-4" />
        </ActionLink>
      )}
    </DetailPage>
  );
}
