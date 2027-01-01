import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink, Users } from "lucide-react";
import DetailPage, { ActionLink, MetaChip } from "@/components/detail/DetailPage";
import RichText from "@/components/ui/RichText";
import CoverImage from "@/components/ui/CoverImage";
import { getCourse } from "@/lib/data";
import { plainText } from "@/lib/text";
import { itemPath } from "@/lib/items";
import { PERSON, workItem } from "@/lib/site";
import { formatNumber } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

// Pages render on first visit and are then cached; admin edits revalidate them.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourse((await params).slug);
  if (!course) return {};
  return { title: `${course.title} · Courses`, description: plainText(course.description, 160) || undefined };
}

export default async function CoursePage({ params }: Props) {
  const course = await getCourse((await params).slug);
  if (!course) notFound();

  return (
    <DetailPage
      trait="Professor"
      crumbs={[
        { label: "Teach", href: "/global-classroom" },
        { label: "Courses", href: "/global-classroom#courses" },
      ]}
      path={itemPath.course(course.slug)}
      jsonLd={workItem("Course", {
        name: course.title,
        path: itemPath.course(course.slug) ?? "/global-classroom",
        description: plainText(course.description, 300),
        image: course.thumbnail || undefined,
        extra: {
          provider: { "@type": "Organization", name: course.platform === "other" ? PERSON.organization.name : course.platform },
          creator: { "@type": "Person", name: PERSON.name },
          ...(course.url && course.url !== "#" ? { sameAs: course.url } : {}),
        },
      })}
      eyebrow={course.platform === "other" ? "Course" : course.platform}
      title={course.title}
      meta={
        course.enrollments > 0 ? (
          <MetaChip tone="accent">
            <Users className="w-3.5 h-3.5" />
            {formatNumber(course.enrollments)} learners
          </MetaChip>
        ) : undefined
      }
    >
      {course.thumbnail && (
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden mb-10 shadow-xl">
          <CoverImage src={course.thumbnail} alt={course.title} />
        </div>
      )}
      <RichText html={course.description} className="font-body leading-relaxed text-foreground/90 mb-8" />
      {course.url && course.url !== "#" && (
        <ActionLink href={course.url}>
          View course
          <ExternalLink className="w-4 h-4" />
        </ActionLink>
      )}
    </DetailPage>
  );
}
