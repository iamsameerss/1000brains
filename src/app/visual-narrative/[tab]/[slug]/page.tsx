import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Award, Calendar, Film as FilmIcon, Play } from "lucide-react";
import DetailPage, { ActionLink, MetaChip } from "@/components/detail/DetailPage";
import RichText from "@/components/ui/RichText";
import CoverImage from "@/components/ui/CoverImage";
import LoadingImg from "@/components/ui/LoadingImg";
import { getFilm, getProject } from "@/lib/data";
import { plainText } from "@/lib/text";
import { PERSON, workItem } from "@/lib/site";
import { youTubeEmbedUrl } from "@/lib/video";
import { findVisualTab } from "../../tabs";

export const revalidate = 300;

const PROJECT_TRAIT = { design: "Designer", "3d-visualization": "Animator", calligraphy: "Calligrapher" } as const;

type Props = { params: Promise<{ tab: string; slug: string }> };

// Pages render on first visit and are then cached; admin edits revalidate them.
export function generateStaticParams() {
  return [];
}

/** The film or project at this URL, only if it belongs to this tab. */
async function load(tabId: string, slug: string) {
  const tab = findVisualTab(tabId);
  if (!tab) return null;
  if (tab.id === "films") {
    const film = await getFilm(slug);
    return film ? { tab, film } : null;
  }
  const project = await getProject(slug);
  return project && "category" in tab && project.category === tab.category ? { tab, project } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tab, slug } = await params;
  const item = await load(tab, slug);
  if (!item) return {};
  const { title, description } = item.film ?? item.project;
  return { title: `${title} · ${item.tab.label}`, description: plainText(description, 160) || undefined };
}

export default async function VisualItemPage({ params }: Props) {
  const { tab: tabId, slug } = await params;
  const item = await load(tabId, slug);
  if (!item) notFound();

  const crumbs = [
    { label: "Create", href: "/visual-narrative" },
    { label: item.tab.label, href: `/visual-narrative/${item.tab.id}` },
  ];

  const path = `/visual-narrative/${item.tab.id}/${slug}`;

  if (item.film) {
    const film = item.film;
    const jsonLd = workItem("Movie", {
      name: film.title,
      path,
      description: plainText(film.description, 300),
      image: film.thumbnail || undefined,
      extra: {
        director: { "@type": "Person", name: PERSON.name },
        ...(film.year ? { dateCreated: String(film.year) } : {}),
        ...(film.awards.length ? { award: film.awards } : {}),
        ...(film.videoUrl ? { sameAs: film.videoUrl } : {}),
      },
    });
    const embed = youTubeEmbedUrl(film.videoUrl);
    return (
      <DetailPage
        crumbs={crumbs}
        path={path}
        jsonLd={jsonLd}
        trait="Film-maker"
        eyebrow={film.category}
        title={film.title}
        subtitle={film.subtitle}
        meta={
          <>
            {film.year ? (
              <MetaChip tone="accent">
                <Calendar className="w-3.5 h-3.5" />
                {film.year}
              </MetaChip>
            ) : null}
            {film.awards.map((award) => (
              <MetaChip key={award} tone="award">
                <Award className="w-3.5 h-3.5" />
                {award}
              </MetaChip>
            ))}
          </>
        }
      >
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black mb-10 shadow-xl">
          {embed ? (
            <iframe
              src={embed}
              title={film.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
            />
          ) : film.thumbnail ? (
            <CoverImage src={film.thumbnail} alt={film.title} className="object-contain" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <FilmIcon className="w-16 h-16 text-accent/30" />
            </div>
          )}
        </div>
        <RichText html={film.description} className="font-body leading-relaxed text-foreground/90" />
        {film.videoUrl && !embed && (
          <div className="mt-8">
            <ActionLink href={film.videoUrl}>
              <Play className="w-4 h-4" />
              Watch the film
            </ActionLink>
          </div>
        )}
      </DetailPage>
    );
  }

  const project = item.project;
  const images = project.images ?? [];
  return (
    <DetailPage
      crumbs={crumbs}
      path={path}
      trait={PROJECT_TRAIT[project.category]}
      jsonLd={workItem(project.category === "calligraphy" ? "VisualArtwork" : "CreativeWork", {
        name: project.title,
        path,
        description: plainText(project.description, 300),
        image: project.images?.[0],
        extra: { genre: item.tab.label, ...(project.tools?.length ? { keywords: project.tools.join(", ") } : {}) },
      })}
      title={project.title}
      meta={(project.tools ?? []).map((tool) => (
        <MetaChip key={tool}>{tool}</MetaChip>
      ))}
    >
      {images.length > 0 && (
        <div className={`grid gap-4 mb-10 ${images.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {images.map((src, i) => (
            // Natural size: artwork should not be cropped.
            <LoadingImg
              key={src}
              src={src}
              alt={images.length > 1 ? `${project.title} (${i + 1})` : project.title}
              wrapperClassName="rounded-2xl"
              className="w-full h-auto rounded-2xl shadow-lg"
              loading={i === 0 ? "eager" : "lazy"}
            />
          ))}
        </div>
      )}
      <RichText html={project.description} className="font-body leading-relaxed text-foreground/90" />
    </DetailPage>
  );
}
