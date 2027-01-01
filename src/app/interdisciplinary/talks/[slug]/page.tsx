import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Calendar, FileText, MapPin, Mic } from "lucide-react";
import DetailPage, { ActionLink, MetaChip } from "@/components/detail/DetailPage";
import RichText from "@/components/ui/RichText";
import { getTalk } from "@/lib/data";
import { formatTalkDate, itemPath } from "@/lib/items";
import { PERSON, workItem } from "@/lib/site";
import { plainText } from "@/lib/text";
import { youTubeEmbedUrl } from "@/lib/video";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

// Pages render on first visit and are then cached; admin edits revalidate them.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const talk = await getTalk((await params).slug);
  if (!talk) return {};
  return { title: `${talk.title} · Talks`, description: plainText(talk.description, 160) || talk.event || undefined };
}

export default async function TalkPage({ params }: Props) {
  const talk = await getTalk((await params).slug);
  if (!talk) notFound();
  const embed = youTubeEmbedUrl(talk.videoUrl);

  return (
    <DetailPage
      crumbs={[
        { label: "Teach", href: "/global-classroom" },
        { label: "Talks", href: "/global-classroom#talks" },
      ]}
      path={itemPath.talk(talk.slug)}
      trait="Speaker"
      jsonLd={workItem("Event", {
        name: talk.title,
        path: itemPath.talk(talk.slug) ?? "/interdisciplinary",
        description: plainText(talk.description, 300) || talk.event,
        extra: {
          startDate: new Date(talk.date).toISOString().slice(0, 10),
          eventStatus: "https://schema.org/EventScheduled",
          location: { "@type": "Place", name: talk.venue || talk.event, ...(talk.venue ? { address: talk.venue } : {}) },
          performer: { "@type": "Person", name: PERSON.name },
          superEvent: { "@type": "Event", name: talk.event },
          ...(talk.videoUrl ? { sameAs: talk.videoUrl } : {}),
        },
      })}
      eyebrow={talk.type.replace("-", " ")}
      title={talk.title}
      subtitle={talk.event}
      meta={
        <>
          <MetaChip tone="accent">
            <Calendar className="w-3.5 h-3.5" />
            {formatTalkDate(talk.date)}
          </MetaChip>
          {talk.venue && (
            <MetaChip>
              <MapPin className="w-3.5 h-3.5" />
              {talk.venue}
            </MetaChip>
          )}
        </>
      }
    >
      {embed && (
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black mb-10 shadow-xl">
          <iframe
            src={embed}
            title={talk.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
        </div>
      )}
      {talk.description ? (
        <RichText html={talk.description} className="font-body leading-relaxed text-foreground/90 mb-8" />
      ) : (
        <p className="flex items-center gap-2 text-muted font-body mb-8">
          <Mic className="w-4 h-4" />
          Presented at {talk.event}.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {talk.slidesUrl && (
          <ActionLink href={talk.slidesUrl}>
            <FileText className="w-4 h-4" />
            View slides
          </ActionLink>
        )}
        {talk.videoUrl && !embed && (
          <ActionLink href={talk.videoUrl}>
            <Mic className="w-4 h-4" />
            Watch the talk
          </ActionLink>
        )}
      </div>
    </DetailPage>
  );
}
